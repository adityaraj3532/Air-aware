// Real ground-station air quality (CPCB and other official monitors) via the World Air Quality Index API.
// https://aqicn.org/api/  — free token: https://aqicn.org/data-platform/token
// The token stays on the server. Endpoints:
//   GET /api/air/station?lat=..&lon=..        city reading: median of fresh stations within 20 km
//   GET /api/air/near?lat=..&lon=..           up to 12 stations around a point (regional map)
//   GET /api/air/batch?points=lat,lon;lat,lon  city reading for many points (state map, max 40)
// WAQI reports each pollutant as a US-EPA AQI sub-index, so PM2.5 / PM10 are converted back to µg/m³
// here; the browser then computes India AQI (CPCB) from real concentrations.

const API = 'https://api.waqi.info';
const MAX_KM = 60; // a station further than this does not represent the point
const TTL = 10 * 60 * 1000;
const cache = new Map();

// US EPA breakpoints (2024 revision): [cLo, cHi, iLo, iHi]
const US_PM25 = [[0, 9, 0, 50], [9.1, 35.4, 51, 100], [35.5, 55.4, 101, 150], [55.5, 125.4, 151, 200], [125.5, 225.4, 201, 300], [225.5, 325.4, 301, 500]];
const US_PM10 = [[0, 54, 0, 50], [55, 154, 51, 100], [155, 254, 101, 150], [255, 354, 151, 200], [355, 424, 201, 300], [425, 604, 301, 500]];

// AQI sub-index -> concentration (inverse of the EPA linear formula)
export function aqiToConc(aqi, table) {
  const v = Number(aqi);
  if (!Number.isFinite(v) || v < 0) return null;
  const row = table.find(([, , , iHi]) => v <= iHi) || table[table.length - 1];
  const [cLo, cHi, iLo, iHi] = row;
  return Math.round((((v - iLo) * (cHi - cLo)) / (iHi - iLo) + cLo) * 10) / 10;
}

function km(a, b) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad, dLon = (b[1] - a[1]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

async function cached(key, fn) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.t < TTL) return hit.v;
  const v = await fn();
  cache.set(key, { t: Date.now(), v });
  if (cache.size > 2000) cache.delete(cache.keys().next().value);
  return v;
}

async function waqi(path) {
  const token = process.env.WAQI_TOKEN?.trim();
  const r = await fetch(`${API}${path}${path.includes('?') ? '&' : '?'}token=${encodeURIComponent(token)}`);
  const j = await r.json();
  if (j.status !== 'ok') throw new Error(typeof j.data === 'string' ? j.data : 'waqi_error');
  return j.data;
}

// Normalise one WAQI feed object
function toStation(d, from) {
  const geo = d.city?.geo;
  const pm25 = aqiToConc(d.iaqi?.pm25?.v, US_PM25);
  const pm10 = aqiToConc(d.iaqi?.pm10?.v, US_PM10);
  return {
    name: d.city?.name || 'Monitoring station',
    url: d.city?.url,
    lat: geo?.[0], lon: geo?.[1],
    distanceKm: from && geo ? Math.round(km(from, geo) * 10) / 10 : null,
    time: d.time?.iso || null,
    usAqi: Number.isFinite(+d.aqi) ? +d.aqi : null,
    pm25, pm10,
    dominant: d.dominentpol || null,
  };
}

export async function nearestStation(lat, lon) {
  const key = `geo:${lat.toFixed(2)},${lon.toFixed(2)}`;
  return cached(key, async () => {
    const st = toStation(await waqi(`/feed/geo:${lat};${lon}/`), [lat, lon]);
    if (st.distanceKm != null && st.distanceKm > MAX_KM) return null;
    if (st.pm25 == null && st.pm10 == null) return null;
    return st;
  });
}

const CITY_KM = 20;              // stations this close count as "the city"
const FRESH_MS = 3 * 60 * 60 * 1000; // ignore readings older than 3 hours when fresher ones exist

const median = (xs) => {
  const v = xs.filter((x) => x != null && Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const m = Math.floor(v.length / 2);
  return Math.round((v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2) * 10) / 10;
};

// City-level reading: median of all fresh stations within CITY_KM (one station can be an outlier or hours old).
// Falls back to the single nearest station if no nearby station has reported recently.
export async function cityReading(lat, lon) {
  const key = `city:${lat.toFixed(2)},${lon.toFixed(2)}`;
  return cached(key, async () => {
    let list = [];
    try { list = await stationsNear(lat, lon); } catch { list = []; }
    const now = Date.now();
    const close = list.filter((s) => s.distanceKm != null && s.distanceKm <= CITY_KM);
    // Every nearby reading from the last 24 h (each at its own hour), used by the browser to
    // calibrate the hourly model against ground truth and build a CPCB-style 24-hour average.
    const samples = close
      .filter((s) => s.time && now - Date.parse(s.time) <= 24 * 60 * 60 * 1000)
      .map((s) => ({ time: s.time, pm25: s.pm25, pm10: s.pm10 }));
    let fresh = close.filter((s) => s.time && now - Date.parse(s.time) <= FRESH_MS);
    if (!fresh.length) {
      // Nothing recent: use the nearby stations from the latest round of updates (within 3 h of the newest one)
      const timed = close.filter((s) => s.time && Number.isFinite(Date.parse(s.time)));
      const newest = Math.max(...timed.map((s) => Date.parse(s.time)));
      fresh = timed.filter((s) => newest - Date.parse(s.time) <= FRESH_MS);
    }
    if (!fresh.length) return nearestStation(lat, lon);
    const nearest = fresh.reduce((a, b) => (a.distanceKm <= b.distanceKm ? a : b));
    const latest = fresh.reduce((a, b) => (Date.parse(a.time) >= Date.parse(b.time) ? a : b));
    return {
      ...nearest,
      stationCount: fresh.length,
      samples,
      stations: fresh.map((s) => ({ name: s.name, usAqi: s.usAqi, distanceKm: s.distanceKm, time: s.time })),
      time: latest.time,
      usAqi: median(fresh.map((s) => s.usAqi)),
      pm25: median(fresh.map((s) => s.pm25)),
      pm10: median(fresh.map((s) => s.pm10)),
    };
  });
}

async function stationsNear(lat, lon) {
  const key = `near:${lat.toFixed(2)},${lon.toFixed(2)}`;
  return cached(key, async () => {
    const d = 0.35; // ~35-40 km box
    const list = await waqi(`/map/bounds?latlng=${lat - d},${lon - d},${lat + d},${lon + d}`);
    const nearest = list
      .filter((s) => Number.isFinite(+s.aqi))
      .map((s) => ({ ...s, dist: km([lat, lon], [s.lat, s.lon]) }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 12);
    const feeds = await Promise.all(nearest.map((s) =>
      cached(`uid:${s.uid}`, () => waqi(`/feed/@${s.uid}/`)).then((f) => toStation(f, [lat, lon])).catch(() => null)));
    return feeds.filter((s) => s && (s.pm25 != null || s.pm10 != null));
  });
}

// 24-hour averages for many cities at once (state map), using the same method as the dashboard:
// calibrate the hourly CAMS model with every station reading from the last 24 h (median ratio,
// each compared at its own hour), then average the calibrated PM2.5 / PM10 over the last 24 hours.
// Without this, cities would be compared at different hours (e.g. Delhi at 6 pm vs others at 2 pm).
const clampRatio = (r) => (Number.isFinite(r) ? Math.min(5, Math.max(0.4, r)) : null);
async function add24hAverages(pts, readings) {
  const idx = readings.map((r, i) => (r ? i : -1)).filter((i) => i >= 0);
  if (!idx.length) return readings;
  const lat = idx.map((i) => pts[i][0].toFixed(3)).join(',');
  const lon = idx.map((i) => pts[i][1].toFixed(3)).join(',');
  const raw = await cached(`m24:${lat}|${lon}`, async () => {
    const r = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&hourly=pm2_5,pm10&past_days=1&forecast_days=1&timezone=GMT`);
    if (!r.ok) throw new Error(`open-meteo ${r.status}`);
    return r.json();
  });
  const models = Array.isArray(raw) ? raw : [raw];
  const hourKey = (ms) => new Date(ms).toISOString().slice(0, 13);
  const nowKey = hourKey(Date.now());
  return readings.map((r, i) => {
    const k = idx.indexOf(i);
    const h = k >= 0 ? models[k]?.hourly : null;
    if (!r || !h?.time) return r;
    const at = (ms) => h.time.findIndex((t) => t.slice(0, 13) === hourKey(ms));
    const samples = r.samples?.length ? r.samples : [r];
    const ratio = (key, series) => clampRatio(median(samples.map((s) => {
      const j = at(Date.parse(s.time));
      return j >= 0 && s[key] != null && series[j] > 0 ? s[key] / series[j] : NaN;
    })));
    const r25 = ratio('pm25', h.pm2_5);
    const r10 = ratio('pm10', h.pm10) ?? r25;
    const iNow = h.time.findIndex((t) => t.slice(0, 13) === nowKey);
    const avg = (series, rr) => {
      if (rr == null || iNow < 0) return null;
      const v = series.slice(Math.max(0, iNow - 23), iNow + 1).filter((x) => x != null);
      return v.length >= 12 ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * rr * 10) / 10 : null;
    };
    // Sanity bound: the 24-h average must stay within 0.5x-1.5x of what stations actually measured,
    // so one station + a model that is far off cannot produce an absurd value.
    const bound = (v, key) => {
      const m = samples.map((x) => x[key]).filter((x) => x != null);
      return v == null || !m.length ? v : Math.round(Math.min(Math.max(v, 0.5 * Math.min(...m)), 1.5 * Math.max(...m)) * 10) / 10;
    };
    const pm25 = bound(avg(h.pm2_5, r25), 'pm25'), pm10 = bound(avg(h.pm10, r10), 'pm10');
    if (pm25 == null && pm10 == null) return r;
    return { ...r, nowPm25: r.pm25, nowPm10: r.pm10, pm25: pm25 ?? r.pm25, pm10: pm10 ?? r.pm10, averaging: '24h' };
  });
}

function send(res, code, body) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : null; };

export async function handleAir(req, res) {
  const url = new URL(req.url, 'http://x');
  // Mounted at /api/air in dev (prefix stripped) and at full path in production
  const route = url.pathname.replace(/^\/api\/air/, '') || '/';
  if (!process.env.WAQI_TOKEN?.trim()) return send(res, 503, { error: 'no_key' });
  try {
    if (route === '/station' || route === '/near') {
      const lat = num(url.searchParams.get('lat')), lon = num(url.searchParams.get('lon'));
      if (lat == null || lon == null || Math.abs(lat) > 90 || Math.abs(lon) > 180) return send(res, 400, { error: 'bad_request' });
      if (route === '/station') return send(res, 200, { station: await cityReading(lat, lon) });
      // Map pins: hide stations that have not reported for over a day (offline monitors)
      const day = 24 * 60 * 60 * 1000;
      const live = (await stationsNear(lat, lon)).filter((s) => !s.time || Date.now() - Date.parse(s.time) <= day);
      return send(res, 200, { stations: live });
    }
    if (route === '/batch') {
      const pts = (url.searchParams.get('points') || '').split(';').slice(0, 40)
        .map((p) => p.split(',').map(num)).filter(([a, b]) => a != null && b != null);
      const out = new Array(pts.length).fill(null);
      let next = 0;
      const worker = async () => {
        while (next < pts.length) {
          const i = next++;
          out[i] = await cityReading(pts[i][0], pts[i][1]).catch(() => null);
        }
      };
      await Promise.all(Array.from({ length: 6 }, worker));
      let stations = out;
      try { stations = await add24hAverages(pts, out); } catch (e) { console.error('[air-stations] 24h', e.message); }
      return send(res, 200, { stations });
    }
    return send(res, 404, { error: 'not_found' });
  } catch (e) {
    const bad = /invalid key|unknown key/i.test(e.message);
    if (!bad) console.error('[air-stations]', e.message);
    return send(res, bad ? 401 : 502, { error: bad ? 'bad_key' : 'upstream_error' });
  }
}
