# AirAware — Project Report

**Live air quality for Indian cities, turned into decisions.**
Live site: https://breathsafe-0sxk.onrender.com · Code: https://github.com/adityaraj3532/Air-aware

---

## Contents
1. Problem and solution
2. How it works (architecture, AQI data pipeline, chatbot)
3. Features, page by page
4. AQI science: India (CPCB) vs US (EPA)
5. Algorithms: Outdoor Planner, Campus Board, best time
6. APIs, endpoints and data flow reference
7. Tech stack and project structure
8. Security, privacy and reliability
9. Deployment and running locally
10. Testing and verification
11. Limitations
12. Future scope

---

## 1. Problem and solution

**The problem.** Air pollution is one of India's largest health risks. Most apps show a single AQI number, often from a global model rather than real measurements, with no guidance on what to do. India AQI and US AQI also disagree for the same air, which confuses people.

**Our solution.** AirAware:
- shows the **measured** air quality from official **CPCB ground stations**, averaged over 24 hours like CPCB does, with the latest hour alongside;
- gives a **calibrated 24-hour and 7-day forecast**;
- tells you **when** to go out (Outdoor Planner) and whether a planned group activity is safe (Campus Board);
- explains **India vs US AQI** with a live side-by-side comparison;
- answers any question through **AirBuddy**, an AI assistant that looks up live data instead of guessing.

### The 60-second pitch

> Air pollution is one of India's biggest health risks, but most people only see a single AQI number with no idea what to do about it. **AirAware turns live air-quality data into decisions.** You search any city and instantly see the live India AQI and US AQI, a 24-hour and 7-day forecast, and a regional map of pollution around you. The Outdoor Planner finds the cleanest time for a walk, run or commute. The Campus Board lets students plan group activities with the predicted AQI built in. And AirBuddy, our AI assistant, answers any question using live weather and air data. The numbers come from **real CPCB ground monitoring stations**, averaged over 24 hours like CPCB does, with a forecast calibrated to those stations. It is deployed live on Render.

**Live link:** https://breathsafe-0sxk.onrender.com

**Three numbers to remember**

- **7 pages:** Live Monitoring, Outdoor Planner, Compare, Campus Board, Air Insights, India vs US AQI, Clean air tips
- **6 pollutants:** PM2.5, PM10, NO₂, O₃, SO₂, CO
- **2 AQI standards:** India (CPCB) and US (EPA), switchable with one click

---

## 2. How it works

### 2.1 The big picture

```
                ┌────────────────────────── Browser (React + Vite) ──────────────────────────┐
 User ─search──▶│ Header ─▶ App.jsx (city + one data object) ─▶ 7 pages                       │
                │   │                      │                         │                        │
                │   │ geocode, model,      │ /api/air/station        │ /api/chat              │
                │   │ weather (no key)     │ (city reading)          │ (AirBuddy)             │
                └───┼──────────────────────┼─────────────────────────┼────────────────────────┘
                    ▼                      ▼                         ▼
   Open-Meteo (free, no key)     ┌────── Our Node server (Render) — keeps all keys secret ──────┐
   • Geocoding  city → lat/lon   │ server/airStations.js            server/chatPlugin.js        │
   • Air Quality (CAMS model,    │   │ WAQI_TOKEN                     │ GEMINI_API_KEY            │
     hourly forecast)            │   ▼                                ▼                           │
   • Forecast (weather)          │ WAQI API ─▶ CPCB ground     Gemini 3.5 Flash (Claude backup)  │
                                 │ stations (real measurements)  │ tool: get_weather_and_air     │
                                 └───────────────────────────────┴───────────────────────────────┘
```

There are **three kinds of data**, and each comes from the best source for it:

| What | Source | Why this source |
| --- | --- | --- |
| **Measured air quality** (what the air *is*) | Official **CPCB ground monitoring stations**, read through the **WAQI** (World Air Quality Index) API | Real instruments on the ground: the most accurate data there is |
| **Hourly forecast** (what the air *will be*) | **Open-Meteo Air Quality API** (the European **CAMS** atmospheric model) | Stations only measure the present; a model is needed to predict the next hours and days |
| **Weather + place search** | Open-Meteo Forecast and Geocoding APIs | Free, no key, worldwide |

### 2.2 How the AQI is fetched and calculated — step by step

**Step 1: city → coordinates.** The user types "Delhi". `services/airQualityService.js` calls the Open-Meteo **Geocoding API**, which returns latitude/longitude (28.61, 77.21) and the full name.

**Step 2: forecast model.** The browser calls the Open-Meteo **Air Quality API** for those coordinates and gets hourly PM2.5, PM10, NO₂ (and O₃, SO₂, CO) from **yesterday to 7 days ahead**. This is a model on a ~40 km grid: good at *patterns* (when pollution rises and falls), but in Indian cities its absolute values can be off by 2× in either direction.

**Step 3: real stations.** The browser asks **our server**: `GET /api/air/station?lat=28.61&lon=77.21`. The server (`server/airStations.js`) holds the secret `WAQI_TOKEN` and:
1. asks WAQI for **every station in a ~40 km box** around the city (`/map/bounds`),
2. fetches the **12 nearest** stations' full readings in parallel (`/feed/@stationId`),
3. **converts** each reading: WAQI gives PM2.5 and PM10 as US-EPA AQI *sub-index* numbers, so we invert the EPA formula to get back the real concentration in µg/m³,
4. keeps stations **within 20 km** of the city,
5. takes the ones that reported in the **last 3 hours** (if none did, the latest round of updates),
6. returns the **median** PM2.5, PM10 and US AQI of those stations, the nearest station's name, how many stations were used, and **every reading from the last 24 hours** with its timestamp.
7. Results are **cached for 10 minutes**, so many users don't hit WAQI's rate limit.

Why the **median of many stations**, not the nearest one? Delhi has ~40 stations that can differ by 100+ points at the same moment, some report hours late, and one may be faulty (we saw a Mumbai station reading 6 while its neighbours read 100–150). The median ignores such outliers and gives a stable, city-wide value.

**Step 4: calibrate the model to the stations.** Back in the browser, every station reading from the last 24 h is compared with what the model predicted **for that same hour**. The ratio station ÷ model is computed for each reading and we take the **median ratio** (limited to 0.4–5×). Example: Prayagraj's stations measured about 0.48× the model today, so the whole model curve is scaled by 0.48. This keeps the model's *shape* (forecast) but the stations' *level* (truth). As a safety check, the resulting 24-hour average is kept within 0.5× to 1.5× of the lowest and highest values the stations actually measured that day, so a city with one station and a badly-off model can't get an absurd number.

**Step 5: the 24-hour average — the main number.** India AQI (CPCB) and US AQI (EPA) are both officially defined on a **24-hour average** of PM, and that is also what news, CPCB and phone weather apps show. So the main number is:
- average of the **calibrated hourly PM2.5 and PM10 over the last 24 hours**,
- converted to India AQI with the CPCB formula (and to US AQI when the user flips the switch).

Underneath, the card also shows **"Right now (latest hour)"**: the stations' current median, so users see if the air is improving or getting worse.

**Step 6: AQI formula.** For each pollutant, the concentration C is placed in its band from the official table and linearly interpolated:

`AQI = (I_high − I_low) / (C_high − C_low) × (C − C_low) + I_low`

The final AQI is the **highest** of the pollutant sub-indices (PM2.5, PM10, NO₂). Example: PM2.5 = 45 µg/m³ falls in India's "Satisfactory" band 31–60 → AQI 75; in the US band 35.5–55.4 → AQI 125 ("Unhealthy for Sensitive Groups"). Same air, different rulers.

**Step 7: everything else comes from the same object.** The service also builds the next-24-hour forecast (calibrated, "Now" = station reading), the 7-day trend (daily averages), and the best outdoor slot. `App.jsx` stores this one object and every page reads from it, so changing the city updates the whole app.

**Step 8: honest labelling and fallbacks.**
- Station data available → tag **"LIVE STATION"**, and the card says e.g. *"Median of 9 ground monitoring stations within 20 km (nearest: Mandir Marg) · latest reading 6:00 pm"*.
- No station within 60 km (small towns) → the calibrated model is used and labelled **"MODEL ESTIMATE"**.
- Internet/API down → clearly labelled **"SAMPLE VIEW"**, never shown as live.

**The maps use the same data:**
- *Regional map* (`CityAqiMap.jsx`): `/api/air/near` returns the 12 nearest stations as pins; stations silent for over a day are hidden. Without stations it falls back to a 5×5 grid of model points, labelled as such.
- *India state map* (`IndiaAirMap.jsx`): `/api/air/batch` returns, for each state's main city, the same **calibrated 24-hour average** as the dashboard (one Open-Meteo request for all cities, stations fetched 6 at a time, cached), so every city is compared over the same 24 hours, not at different hours of the day. States with no reporting station are grey "No data" rather than a made-up number.

**Why our number differs from your phone's weather app:** phone apps usually show the **US** scale and a **model** estimate. We show real **station** measurements (and India's scale by default). When the model over-predicts, phones read higher than us; when it under-predicts (Jaipur today: stations 183 vs model 154), they read lower. Ground stations are the more accurate source.

**Comparing cities fairly (the "why is Delhi lower than Jaipur?" question).** An early version of the state map compared each city's *latest hour*, but stations report at different times: Delhi's latest reading was from a clean 6 pm hour (PM2.5 14.5 µg/m³), while most other cities' were from dirtier 1–3 pm hours. That made Delhi look like India AQI 55. Fixes:
1. Every city on the map now uses the **same calibrated 24-hour average** as the dashboard, so all cities are compared over the same 24 hours.
2. **Sanity bound:** a 24-hour average must stay within 0.5×–1.5× of the lowest/highest values the stations measured that day. Without it, Shimla (one station, model far off) showed 305; with it, 161.

Example ranking on the day we tested (India AQI, 24-hour average):

| Rank | City | AQI | | Rank | City | AQI |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Guwahati | 308 | | 9 | Gurugram | 139 |
| 2 | Kolkata | 267 | | 10 | Bengaluru | 120 |
| 3 | Bhopal | 211 | | 11 | Ahmedabad | 116 |
| 4 | Jaipur | 190 | | **12** | **Delhi** | **115** |
| 5 | Agartala | 190 | | 13 | Patna | 110 |
| 6 | Lucknow | 184 | | 14 | Mumbai | 101 |
| 7 | Shimla | 161 | | … | … | … |
| 8 | Visakhapatnam | 151 | | 28 | Srinagar | 31 |

**Delhi is often the most polluted city, but not on every day.** That day, all 42 stations in and around Delhi measured relatively clean air (mostly US AQI 36–109 in the evening; 24-hour PM2.5 ≈ 33 µg/m³, against 87 in Jaipur and 110 in Kolkata). The app reports what the official monitors measure instead of assuming Delhi is always worst — a sign the data is real, not hard-coded.

### 2.3 How the AirBuddy chatbot gets its answers

```
 Browser (AqiExplainer.jsx)            Our server (chatPlugin.js)                 Outside APIs
 ─────────────────────────             ──────────────────────────                 ────────────
 POST /api/chat  ───────────────────▶  adds secret GEMINI_API_KEY  ───────────▶  Google Gemini 3.5 Flash
 { history: last messages,             + system prompt + 1 tool                   (generativelanguage.googleapis.com)
   context: city, India AQI,                                                          │
   US AQI, PM2.5, PM10 }                                                              │ "call get_weather_and_air('Kota')"
                                       runs the tool:  ◀──────────────────────────────┘
                                       • Open-Meteo geocode + weather
                                       • /api/air city reading (WAQI stations)
                                       sends results back  ─────────────────────▶  Gemini writes the answer
 shows the reply  ◀──────────────────  { reply: "..." }  ◀──────────────────────────────┘
```

1. **The browser never sees the AI key.** It sends the conversation (last 20 messages) plus context (current city, its India/US AQI and PM values) to **our** endpoint `/api/chat`.
2. **The server adds the secret key** (`GEMINI_API_KEY`, stored in `.env` locally and in Render's Environment settings online) and calls **Google Gemini 3.5 Flash** (free tier) at `generativelanguage.googleapis.com`.
3. **Tool calling.** We give Gemini one tool, `get_weather_and_air(place)`. For questions like *"weather in Prayagraj right now?"*, Gemini doesn't guess: it asks our server to run the tool. The server geocodes the place, fetches live weather from Open-Meteo and the **same median station reading** as the dashboard, and sends it back. Gemini then writes the answer, e.g. *"20 °C, clear… US AQI 68 from the Nagar Nigam ground station."* Up to 4 tool rounds per question.
4. **General questions** (*"capital of India?"*) are answered directly by Gemini.
5. **Backups:** if Gemini fails and a Claude key (`ANTHROPIC_API_KEY`) is set, the server retries with **Claude**. If no AI works, the browser answers from a built-in keyword engine and the reply gets a small **"Offline answer"** badge. The header shows **"Online · AI powered"** or **"Offline answers only"**.
6. **Safety:** request body capped at ~100 KB, history limited to 20 messages, the key is read from the environment and never committed (`.env` is in `.gitignore`).
7. **Networks with a proxy** (e.g. college Wi-Fi): the dev server reads the Windows/`HTTPS_PROXY` proxy setting and sends its API calls through it (`vite.config.js`), otherwise Google and WAQI would time out.

---

## 3. Features, page by page

| Page | What it does | Owner |
| --- | --- | --- |
| Live Monitoring | 24-hour AQI gauge + latest hour, India/US switch, 6 pollutant readings, hourly curve, regional map, India state map, health advice, 7-day trend | Member 1 (layout), Member 3 (maps, charts) |
| Outdoor Planner | Pick activity + duration; finds the cleanest time window in the next 24 h, avoiding midday heat and darkness | Member 3 |
| Compare places | Live side-by-side AQI, PM2.5, PM10 of two cities | Member 2 |
| Campus Board | Post group activities; shows predicted AQI at that time and suggests a cleaner slot; saved in the browser | Member 4 |
| Air Insights | Current weather + air, cleanest and worst hour ahead, 24-hour bars, CSV report download | Member 2 |
| India vs US AQI | AirBuddy AI chat, side-by-side scales, PM2.5 slider to see both numbers change | Member 4 (chat), Member 2 (scales) |
| Clean air tips | Tips picked for today's air (indoor plants, HEPA purifier, windows, N95 masks, habits) with "Do this now" tags, then the Learn section: AQI scale explorer, 6 pollutants explained, health effects, myths vs facts | Member 1 |

Also: city search with autocomplete, "use my location" button, dark mode, phone layout, and the AirBuddy character whose face, mask and animation change with the AQI level.

---

### Interface details
- **City search** with autocomplete (Open-Meteo Geocoding, 250 ms debounce, keyboard support), "use my location" button, and the last city is remembered across refreshes (localStorage).
- **Dark mode** and **AQI-coloured themes**: the whole app's colours shift with the air quality level.
- **AirBuddy character**: an SVG character with six moods (happy at Good, mask at Moderate, coughing at Poor, dizzy at Severe).
- **AirBuddy chat**: avatar header with Online/Offline status, sliding message bubbles, typing indicator, quick-question chips, "New chat".
- **Animations**: sections reveal as you scroll, cards lift with a cursor-following glow, buttons ripple, the gauge counts up, background colour blobs drift.
- **Clean air tips page** (`pages/Learn.jsx` + `components/CleanAirCorner.jsx`, sidebar item "Clean air tips"): kept off Live Monitoring so the main page stays short. It opens with 19 practical tips in four groups — *Indoor plants* (snake plant, money plant, areca palm, spider plant, peace lily, tulsi, aloe vera), *Home air* (windows, HEPA purifier, kitchen exhaust, no incense/coils indoors, wet-mopping), *Going out* (N95 masks, cleaner hours, quieter streets, car recirculation) and *Your body* (water, antioxidant food, steam, warning signs). Each tip has a rule for when it applies: **always**, only when the air is **clean** (AQI ≤ 100, e.g. "open windows now"), when **polluted** (AQI > 100, e.g. "keep windows shut", "run a HEPA purifier") or **severe** (AQI > 200, "skip hard exercise outside"). Tips for today's air are tagged **"Do this now"** and shown first. It is honest that plants only help a little with fine dust; a HEPA purifier is the real fix on bad days.
- **Phone layout**: the sidebar becomes a swipeable tab bar and cards stack in one column.
- **SVG icon set** instead of emojis, so it looks the same on every device.

---

## 4. AQI science: India (CPCB) vs US (EPA)

AQI is **calculated**, not measured. Each pollutant's concentration C is placed in its band and linearly interpolated:

`AQI = (I_high − I_low) / (C_high − C_low) × (C − C_low) + I_low`

The overall AQI is the **highest** pollutant sub-index. Both standards are officially defined on a **24-hour average** for PM2.5 and PM10.

**India AQI (CPCB) — PM2.5 and PM10 bands (µg/m³, 24-h average)**

| AQI | Category | PM2.5 | PM10 |
| --- | --- | --- | --- |
| 0–50 | Good | 0–30 | 0–50 |
| 51–100 | Satisfactory | 31–60 | 51–100 |
| 101–200 | Moderate | 61–90 | 101–250 |
| 201–300 | Poor | 91–120 | 251–350 |
| 301–400 | Very Poor | 121–250 | 351–430 |
| 401–500 | Severe | 250+ | 430+ |

**US AQI (EPA, 2024 revision) — PM2.5 bands (µg/m³)**

| AQI | Category | PM2.5 |
| --- | --- | --- |
| 0–50 | Good | 0–9.0 |
| 51–100 | Moderate | 9.1–35.4 |
| 101–150 | Unhealthy for Sensitive Groups | 35.5–55.4 |
| 151–200 | Unhealthy | 55.5–125.4 |
| 201–300 | Very Unhealthy | 125.5–225.4 |
| 301–500 | Hazardous | 225.5+ |

**Same air, different rulers.** PM2.5 = 45 µg/m³ → India AQI 75 (Satisfactory) but US AQI 125 (Unhealthy for Sensitive Groups). The US scale warns earlier, so its number is usually higher. India AQI is right for comparing with Indian news and government alerts; US AQI is useful for sensitive people and for comparing countries. The app shows both, switchable with one click.

**Implementation notes** (`utils/aqi.js`): India AQI is computed from PM2.5, PM10 and NO₂; values are matched by the band's upper bound so decimals like 30.4 µg/m³ land in the right band (an earlier bug pushed them to 500). WAQI reports PM as US sub-indices, so `server/airStations.js` inverts the EPA formula to recover µg/m³.

---

## 5. Algorithms

**Outdoor Planner** (`pages/Planner.jsx`)
1. Each activity has suitable hours (e.g. running 5–9 am and 5–8 pm; walking most of the day).
2. Slide a window of the chosen duration over the next 24 calibrated hourly forecasts.
3. Skip windows outside the activity's suitable hours.
4. Score = average AQI in the window + 40 if strenuous during midday heat (11 am–4 pm) + 15 if dark + a small penalty for being further in the future.
5. The lowest score wins; up to 2 alternatives at least 2 hours apart are shown.

**Campus Board** (`pages/CampusBoard.jsx`)
- Students post an activity (title, place, time, intensity); saved in the browser (localStorage).
- For each activity, the forecast hour closest to its time gives the predicted AQI.
- Verdict: *Good to go*, *Lower the intensity* or *Move indoors*. Strenuous activities use a stricter limit (AQI 100 instead of 150).
- "Suggest a cleaner slot" moves the event to the cleanest daylight hour.

**Best time / cleanest hour** (Live Monitoring, Air Insights): the lowest predicted AQI in the next 12 hours, and the highest for "most polluted hour".

**City reading** (`server/airStations.js`): median of fresh stations within 20 km (see section 2.2). **Calibration** (`services/airQualityService.js`): median of station ÷ model ratios, each at the station reading's own hour, clamped to 0.4–5.

---

## 6. APIs, endpoints and data flow reference

**External APIs**

| API | Used for | Key needed | Called from |
| --- | --- | --- | --- |
| Open-Meteo Geocoding | city name → lat/lon, search suggestions | No | Browser, server (chat tool) |
| Open-Meteo Air Quality (CAMS) | hourly PM2.5, PM10, NO₂, O₃, SO₂, CO forecast, yesterday + 7 days | No | Browser, server (chat tool) |
| Open-Meteo Forecast | temperature, humidity, wind, UV, weather code | No | Browser, server (chat tool) |
| WAQI (aqicn.org) | CPCB ground-station readings: `/map/bounds`, `/feed/@id`, `/feed/geo:lat;lon` | `WAQI_TOKEN` | **Server only** |
| Google Gemini 3.5 Flash | AirBuddy answers with tool calling | `GEMINI_API_KEY` | **Server only** |
| Anthropic Claude | backup chatbot | `ANTHROPIC_API_KEY` (optional) | **Server only** |
| Esri / OpenStreetMap tiles | regional map background | No | Browser |

**Our server's endpoints**

| Endpoint | Returns | Used by |
| --- | --- | --- |
| `GET /api/air/station?lat&lon` | city reading: median PM2.5/PM10/US AQI of fresh stations within 20 km, station count, nearest name, latest time, all readings from the last 24 h | Every page (via `airQualityService.js`), chatbot tool |
| `GET /api/air/near?lat&lon` | up to 12 nearest stations with their readings (silent > 24 h removed) | Regional map |
| `GET /api/air/batch?points=lat,lon;…` | city reading for up to 40 points, 6 at a time | India state map |
| `POST /api/chat` | `{ reply }` from Gemini/Claude with live-data tool calls | AirBuddy chat |
| `GET /healthz` | ok | Render health check |

All `/api/air` results are cached in memory for 10 minutes. Errors return clear codes: `no_key`, `bad_key`, `upstream_error`, `rate_limited`.

---

## 7. Tech stack and project structure

**Stack:** React 18 + Vite 6 (frontend) · Node.js `http` server, no framework (backend) · Leaflet (maps) · `@svg-maps/india` (state map) · hand-made SVG charts · Open-Meteo + WAQI (data) · Gemini 3.5 Flash with Claude backup (AI) · Render (hosting) · localStorage (no database).

```
App.jsx                  app state: city, live data, page, theme, AQI standard
main.jsx                 entry; starts site-wide animations (utils/motion.js)
pages/                   Overview (Live Monitoring), Planner, Compare, CampusBoard, Insights, Learn (the "Clean air tips" page)
components/              Header, Sidebar, AqiGauge, AirBuddy, AqiExplainer (chat + India vs US),
                         CityAqiMap, IndiaAirMap, WeekTrend, WeatherCard, Icon, Login/Profile modals
services/airQualityService.js   the AQI data pipeline (steps 1–8)
utils/aqi.js             CPCB and EPA formulas, levels, colours
utils/motion.js          scroll reveal, cursor glow, click ripple
server/index.js          production server: serves dist/, /api/air/*, /api/chat, /healthz
server/airStations.js    WAQI station fetching, median, caching
server/chatPlugin.js     AirBuddy: Gemini/Claude calls, tool calling
vite.config.js           dev server; mounts the same API routes; proxy support
render.yaml              Render deployment config
data/airQualityData.js   clearly-labelled sample data for offline mode
```

---

## 8. Security, privacy and reliability

- **No secrets in the browser.** `WAQI_TOKEN`, `GEMINI_API_KEY` and `ANTHROPIC_API_KEY` live only on the server (`.env` locally, Render Environment online); `.env` is gitignored.
- **Input limits:** chat body capped at ~100 KB, history at 20 messages; coordinates validated; station names escaped before being shown in map popups.
- **Static file safety:** the server blocks path traversal and malformed URLs.
- **Privacy:** no database; login, profile, campus events, theme and last city stay in the user's own browser.
- **Reliability:** 10-minute caching; layered fallbacks (stations → calibrated model → labelled sample data; Gemini → Claude → offline answers); every fallback is labelled on screen.

---

## 9. Deployment and running locally

**Online (Render):** `render.yaml` builds with `npm ci && npm run build` and starts with `npm start` (`server/index.js`). Environment variables: `WAQI_TOKEN`, `GEMINI_API_KEY`, optional `ANTHROPIC_API_KEY`. The free plan sleeps when idle; the first request wakes it in about a minute.

**Locally:**
1. `npm install`
2. Create `.env` in the project root:
   ```
   WAQI_TOKEN=...        # free: https://aqicn.org/data-platform/token
   GEMINI_API_KEY=...    # free: https://aistudio.google.com/apikey
   ANTHROPIC_API_KEY=    # optional
   ```
3. `npm run dev` → http://localhost:5173

On networks that force a proxy (e.g. college Wi-Fi), the dev server reads the Windows proxy or `HTTPS_PROXY` and routes its API calls through it.

---

## 10. Testing and verification

- **Data accuracy:** city readings compared against WAQI's raw station feeds for Delhi (42 stations), Prayagraj, Jaipur and Mumbai; the median and 24-hour averages were checked by hand.
- **Formulas:** India and US AQI checked against the official CPCB and EPA tables, including decimal edge cases.
- **Chatbot:** tested with live-data questions ("weather of Prayagraj right now") and general ones ("capital of India"), with and without a key, and on a proxied network.
- **UI:** checked in the browser on desktop and phone widths, light and dark mode, with no console errors.

---

## 11. Limitations

- The 24-hour average is the calibrated model averaged over 24 h (WAQI gives no station history); towns with no station within 60 km show model estimates, clearly labelled.
- India AQI is computed from 3 of the 8 CPCB pollutants.
- Campus Board and login are browser-only (no shared database yet).
- The state map shows each state's main city, not a state-wide average; 7 states have no reporting station.
- Free hosting sleeps when idle.

---

## 12. Future scope

1. Real accounts and a shared database so campus events are visible to all students.
2. Push notifications: "AQI in your area will cross 200 at 6 pm".
3. Machine-learning forecast trained on station history instead of scaling the model.
4. Health profiles (asthma, elderly, kids) that personalise thresholds and the Clean air corner tips.
5. Hindi and regional-language support.
6. A mobile app (PWA) that works offline.

### What makes it different
Other apps show a number. AirAware tells you **what to do**: the best time to go out, whether your planned group activity is safe, and answers in plain language through an AI that checks live data. It also explains India vs US AQI, which confuses most people.

### Social impact
Students and outdoor workers can cut their exposure by choosing cleaner hours; schools and colleges can plan sports and events safely.

