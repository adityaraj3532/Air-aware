// Real ground-station air quality (CPCB and other official monitors) via the World Air Quality Index API.
// https://aqicn.org/api/  — free token: https://aqicn.org/data-platform/token
// The token stays on the server. Endpoints:
//   GET /api/air/station?lat=..&lon=..        nearest station to a point
//   GET /api/air/near?lat=..&lon=..           up to 12 stations around a point (regional map)
//   GET /api/air/batch?points=lat,lon;lat,lon  nearest station for many points (state map, max 40)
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
      if (route === '/station') return send(res, 200, { station: await nearestStation(lat, lon) });
      return send(res, 200, { stations: await stationsNear(lat, lon) });
    }
    if (route === '/batch') {
      const pts = (url.searchParams.get('points') || '').split(';').slice(0, 40)
        .map((p) => p.split(',').map(num)).filter(([a, b]) => a != null && b != null);
      const out = await Promise.all(pts.map(([a, b]) => nearestStation(a, b).catch(() => null)));
      return send(res, 200, { stations: out });
    }
    return send(res, 404, { error: 'not_found' });
  } catch (e) {
    const bad = /invalid key|unknown key/i.test(e.message);
    if (!bad) console.error('[air-stations]', e.message);
    return send(res, bad ? 401 : 502, { error: bad ? 'bad_key' : 'upstream_error' });
  }
}
