# AirAware — Team Contributions and Judge Prep

Each member owns one area. Read **your** section twice and practise its questions out loud. For how everything works in detail (especially the AQI data pipeline in section 2.2), read **AirAware_Project_Report.md**.

**Replace "Member 1–4" with your real names before you print this.**

---

## 1. The 60-second pitch

Whoever opens says this. Everyone should be able to say it.

> Air pollution is one of India's biggest health risks, but most people only see a single AQI number with no idea what to do about it. **AirAware turns live air-quality data into decisions.** You search any city and instantly see the live India AQI and US AQI, a 24-hour and 7-day forecast, and a regional map of pollution around you. The Outdoor Planner finds the cleanest time for a walk, run or commute. The Campus Board lets students plan group activities with the predicted AQI built in. And AirBuddy, our AI assistant, answers any question using live weather and air data. The numbers come from **real CPCB ground monitoring stations**, averaged over 24 hours like CPCB does, with a forecast calibrated to those stations. It is deployed live on Render.

**Live link:** https://breathsafe-0sxk.onrender.com
The free Render plan sleeps when idle. Open the link 2 minutes before you present so it is awake.

**Three numbers to remember**

- **7 pages:** Live Monitoring, Outdoor Planner, Compare, Campus Board, Air Insights, India vs US AQI, Clean air tips
- **6 pollutants:** PM2.5, PM10, NO₂, O₃, SO₂, CO
- **2 AQI standards:** India (CPCB) and US (EPA), switchable with one click

---

## 2. The AQI data pipeline in 30 seconds (everyone must be able to say this)

> "We take real measurements from official CPCB ground stations through the WAQI API, on our server so the token stays secret. For a city, we take the **median of every station within 20 km** that reported in the last 3 hours, so one faulty or late station can't skew it. Stations can't forecast, so we also fetch the CAMS model from Open-Meteo and **calibrate it to the stations**: we compare every station reading from the last 24 hours with what the model predicted for that hour and scale by the median ratio. The main number is the **24-hour average**, the way CPCB defines AQI, and we show the latest hour underneath."

**The chatbot in 15 seconds:** "The browser sends the chat to our server, which adds the secret Gemini key and calls Gemini 3.5 Flash. Gemini can call our tool `get_weather_and_air`, which fetches live weather and the same station reading, so answers use real data. Claude is the backup, then a built-in offline engine."

---

## 3. Who owns what

| Member | Area | Key files |
| --- | --- | --- |
| Member 1 | Frontend and UI/UX | `App.jsx`, `components/Header.jsx`, `Sidebar.jsx`, `Icon.jsx`, `AirBuddy.jsx`, `CleanAirCorner.jsx`, `pages/Learn.jsx`, `index.css`, `utils/motion.js` |
| Member 2 | AQI data and science | `services/airQualityService.js`, `utils/aqi.js`, `pages/Compare.jsx`, `pages/Insights.jsx`, `data/airQualityData.js` |
| Member 3 | Maps, charts, planner logic | `components/CityAqiMap.jsx`, `IndiaAirMap.jsx`, `WeekTrend.jsx`, `AqiGauge.jsx`, `pages/Planner.jsx` |
| Member 4 | Backend, AI chatbot, deployment | `server/index.js`, `server/chatPlugin.js`, `components/AqiExplainer.jsx`, `pages/CampusBoard.jsx`, `render.yaml` |

**Tech stack (everyone must know):** React 18 + Vite 6 frontend · Node.js server · Leaflet maps · Open-Meteo APIs · Google Gemini 3.5 Flash (Claude as backup) for the chatbot · hosted on Render free plan · no database, user data stays in the browser's localStorage.

---

## 4. Member 1: Frontend and UI/UX

**Your one-line role:** "I built the user interface: the app structure, all the pages' layout, the design system, dark mode, mobile layout, animations, the AirBuddy character and the Clean air corner tips."

**Memorise these points**

1. **React + Vite.** React builds the UI from components; Vite is the dev server and build tool (fast reloads, bundles the app into `dist/` for production).
2. **State lives in `App.jsx`.** It holds the selected city, the live data, the active page, theme and AQI standard. Pages get data as *props*. No router library: a `switch` on `activePage` picks the page.
3. **Theme follows the air.** The app container gets a class like `theme-moderate`, so background colours shift with the AQI level. Dark mode is a `mode-dark` class. Both choices are saved in `localStorage`.
4. **Icons.** We replaced emojis with our own SVG line icon set (`Icon.jsx`), because emojis look different on every phone and look unprofessional. Icons inherit text colour and size, so they work in dark mode automatically.
5. **AirBuddy character** (`AirBuddy.jsx`) is pure SVG + CSS animation. Six moods match the six India AQI levels: happy and bouncing at Good, wearing a mask at Moderate, coughing at Poor, dizzy at Severe. 
6. **Responsive design.** On phones the sidebar turns into a horizontal scrolling tab bar and cards stack in one column (CSS media queries at 680 px and 760 px).
7. **Search box** has debounced autocomplete (waits 250 ms after typing) and keyboard support (arrows, Enter, Escape).
8. **Animations** (`utils/motion.js` + CSS): sections fade in as you scroll (IntersectionObserver), cards lift with a glow that follows the cursor, buttons ripple on click, the AQI gauge counts up from 0, and background colour blobs drift slowly. No animation library is used.
9. **AirBuddy chat UI:** avatar header with an Online/Offline status, message bubbles that slide in, a three-dot typing indicator, "New chat" button and quick-question chips.
10. **Clean air tips page** (sidebar item, `pages/Learn.jsx` + `CleanAirCorner.jsx`; the old Learn content is below the tips): 19 tips in 4 tabs (Indoor plants, Home air, Going out, Your body). Each tip has a condition: always, clean air (AQI ≤ 100), polluted (> 100) or severe (> 200). Tips for today's air get a "Do this now" tag and come first, so the advice flips automatically: "open windows now" on clean days, "keep windows shut + run a HEPA purifier" on bad days.
11. **Accessibility:** buttons have `aria-label`s, the search is a proper combobox, decorative icons are hidden from screen readers.

**Likely judge questions**

| Question | Your answer |
| --- | --- |
| Why React? | Component reuse: the same gauge, cards and charts appear on several pages; and React re-renders everything automatically when the city's data changes. |
| Why no React Router? | Only 7 views and no need for shareable URLs per page; a simple state switch kept the bundle smaller and the code simpler. A router is easy to add later. |
| How does dark mode work? | One CSS class on the root (`mode-dark`) switches CSS variables; the choice is saved in localStorage so it survives reloads. |
| Is it mobile friendly? | Yes, media queries reflow the layout; the sidebar becomes a swipeable tab bar on phones. |
| Do indoor plants really clean the air? | A little. They make a home feel fresher, but you'd need hundreds to remove fine dust, so the corner says so honestly and recommends a HEPA purifier on bad days. We didn't want to give people false comfort. |
| How does the Clean air corner choose tips? | Each tip has a rule (always / AQI ≤ 100 / > 100 / > 200). We filter by today's AQI and put the urgent ones first with a "Do this now" tag. |
| What was hardest? | Making one layout work for 6 colour themes × light/dark, and keeping the phone layout from overflowing. |

---

## 5. Member 2: AQI data and science

**Your one-line role:** "I handled the data: fetching live pollution data, and converting raw pollutant readings into India AQI and US AQI correctly."

**Memorise these points**

1. **Two data sources, each for what it is best at.** *Measurements* come from **official CPCB ground monitoring stations** through the **WAQI API** (via our server, so the token stays secret). *Forecasts* come from the **Open-Meteo Air Quality API** (CAMS model). Know the 8 steps in section 2.2 of AirAware_Project_Report.md by heart.
   - City reading = **median** of all stations within **20 km** that reported in the last **3 hours** (Delhi: ~9–38 stations).
   - WAQI gives PM as US AQI sub-indices; we invert the EPA formula to get µg/m³, then calculate India AQI ourselves.
   - **Calibration:** every station reading from the last 24 h is compared with the model at the same hour; the **median ratio** scales the whole model forecast (e.g. Prayagraj ×0.48, Jaipur ×1.63).
   - **Main number = 24-hour average** of the calibrated PM2.5/PM10, like CPCB. Below it: **"Right now (latest hour)"**.
2. **AQI is not measured, it is calculated.** For each pollutant you compute a *sub-index* by linear interpolation inside its breakpoint band. The final AQI is the **highest** sub-index.
3. **Formula** (say it in words if asked):
   `AQI = (I_high − I_low) / (C_high − C_low) × (C − C_low) + I_low`
   where C is the concentration and the band's limits come from the CPCB table.
4. **India AQI (CPCB)** six levels: Good 0–50, Satisfactory 51–100, Moderate 101–200, Poor 201–300, Very Poor 301–400, Severe 401–500. We calculate it from PM2.5, PM10 and NO₂.
5. **Key PM2.5 breakpoints (India):** 0–30 Good, 31–60 Satisfactory, 61–90 Moderate, 91–120 Poor, 121–250 Very Poor, 250+ Severe.
6. **US AQI (EPA)** is stricter: PM2.5 of just 35.5 µg/m³ is already "Unhealthy for Sensitive Groups". That is why the US number is usually higher for the same air. Six levels: Good, Moderate, Unhealthy for Sensitive Groups, Unhealthy, Very Unhealthy, Hazardous.
7. **Forecast processing:** the calibrated hourly values give the next-24-hour chart and the Planner; each day's hourly AQI is averaged for the 7-day trend. The "best slot" is the lowest AQI in the next 12 hours.
8. **Honest labels:** "LIVE STATION" (station data), "MODEL ESTIMATE" (no station within 60 km), "SAMPLE VIEW" (offline). The card names the stations used and the time of the latest reading.
9. **Bug we fixed:** decimal values like PM2.5 = 30.4 fell between CPCB's integer bands and wrongly jumped to 500; we match by upper bound so they land in the correct band.

**Likely judge questions**

| Question | Your answer |
| --- | --- |
| Where does the data come from? Is it real? | Real CPCB ground stations via WAQI: the median of all stations within 20 km, averaged over 24 hours. The card names the stations. The forecast is the CAMS model calibrated to those stations. |
| Why is Delhi lower than Jaipur / Kolkata on your map? Delhi is always the worst! | Delhi is often the worst, but not every day. We show what the 42 official monitors around Delhi measured: on our test day its 24-hour PM2.5 was ~33 µg/m³ vs 87 in Jaipur and 110 in Kolkata. Every city is compared on the same 24-hour average, so time of day can't bias it. We report measurements, we don't assume. |
| Was it always compared fairly? | No, and we fixed it: the first version compared each city's latest hour, and Delhi's was a clean 6 pm hour while others were from 2 pm. Now every city uses the same calibrated 24-hour average, with a sanity bound so a single odd station can't produce an absurd value. |
| Why is your AQI different from my phone's weather app? | Phones usually show the US scale and a model estimate. We show measured station data, 24-hour averaged, on India's scale by default. When the model over-predicts, phones read higher than us. |
| Why a 24-hour average? | That is how CPCB and EPA officially define AQI, and what news reports. We still show the latest hour below it, so you see if air is improving. |
| Why does India AQI differ from US AQI? | Same air, different rulers. Both use 0–500, but the US breakpoints are lower, so the US warns earlier. |
| Why show both? | India AQI matches Indian news and government alerts; US AQI is better for sensitive people and comparing with other countries. |
| Why WAQI and not CPCB directly? | WAQI republishes CPCB station data in one clean, fast API and also covers other countries; the government portal is slower and less reliable. |
| Why did you need two sources? | Stations are accurate but cannot forecast; the model forecasts but can be 2× off in Indian cities. We calibrate the model with the stations: the model's shape, the stations' level. |
| Do you include all 8 CPCB pollutants? | We fetch 6 and compute India AQI from PM2.5, PM10 and NO₂, the main drivers in Indian cities. Adding O₃, SO₂ and CO sub-indices is a small extension. |

---

## 6. Member 3: Maps, charts and planner logic

**Your one-line role:** "I built the visual parts: the interactive maps, the forecast charts, and the algorithm behind the Outdoor Planner."

**Memorise these points**

1. **Regional AQI Map** (`CityAqiMap.jsx`) uses **Leaflet** (open-source map library) with free Esri tiles. When the city changes, it plots up to **12 real ground monitoring stations** around the city, each with its India AQI, station name and readings. Stations that haven't reported for a day are hidden.
2. If no stations are found, it falls back to a 5 × 5 grid of model estimates (25 points, one API request) and says so on the map.
3. Scroll-wheel zoom is off until you click the map, so the page scroll doesn't get trapped.
4. **India state map** (`IndiaAirMap.jsx`) is an SVG map of India (`@svg-maps/india`). Each state is coloured by AQI level; clicking a state switches the whole dashboard to its main city.
5. **Charts are hand-made SVG**, no chart library: the hourly curve on Live Monitoring and the 7-day trend (`WeekTrend.jsx`). The weekly chart resizes itself with a `ResizeObserver`, shows hover tooltips, an average line and KPI cards (average, cleanest day, most polluted, days above 100).
6. **AQI gauge** is an SVG circle whose stroke length shows AQI out of 500.
7. **Outdoor Planner algorithm** (`Planner.jsx`):
   1. Each activity has suitable hours (e.g. running 5–9 am and 5–8 pm).
   2. For the chosen duration, slide a window over the next 24 hourly forecasts.
   3. Skip windows outside suitable hours.
   4. Score = average AQI + 40 if strenuous during midday heat (11 am–4 pm) + 15 if dark + a small penalty for being further in the future.
   5. Lowest score wins; up to 2 alternatives at least 2 hours apart are shown.

**Likely judge questions**

| Question | Your answer |
| --- | --- |
| Why Leaflet and not Google Maps? | Leaflet is free and open-source with no API key or billing; Google Maps needs a paid key. |
| How do you get many stations without being slow? | One request lists stations in a box around the city; the server fetches the 12 nearest in parallel and caches them for 10 minutes. |
| Why does the city AQI use many stations, not just the nearest one? | Big cities have many monitors (Delhi has ~40) that can differ by 100+ points, and some report hours late. So the city value is the **median** of every station within 20 km that reported in the last 3 hours. The median ignores outliers such as a faulty station reading 6, and the value no longer jumps when a different "nearest" station is picked. |
| Why build charts yourself instead of a library? | Full control of the look, colour bands by AQI level, and a smaller bundle. |
| How does the planner decide the "best time"? | Sliding window over the hourly forecast, scored by average AQI plus penalties for heat and darkness; lowest score wins. |
| Is the state map data live? | Yes: each state shows the median station reading around its main city. States with no reporting station show grey "No data" instead of a fake number. |

---

## 7. Member 4: Backend, AI chatbot and deployment

**Your one-line role:** "I built the backend and the AI: the Node server, the AirBuddy chatbot that looks up live data, the Campus Board, and the deployment on Render."

**Memorise these points**

1. **Why we need a server at all:** the AI API key must stay secret. If it were in the browser code, anyone could copy it. The browser calls our `/api/chat`; only the server knows the key (read from environment variables, never committed: `.env` is in `.gitignore`).
2. **Server** (`server/index.js`): plain Node.js `http` server, no framework. It serves the built React app from `dist/`, handles `/api/chat`, and has `/healthz` for Render's health check. It blocks path traversal (can't read files outside `dist/`).
3. **AirBuddy uses tool calling.** We give the AI one tool, `get_weather_and_air(place)`. When the user asks "What's the AQI in Kota?", the AI requests the tool; our server geocodes the place, fetches live weather (Open-Meteo) and the **same median ground-station reading** the dashboard uses (WAQI), sends it back, and the AI writes the answer. So answers are live, not guessed. Max 4 tool rounds per question. (Full diagram: section 2.3 of AirAware_Project_Report.md.)
4. **Two AI providers:** Google **Gemini 3.5 Flash** (free tier) is used first; if it fails and a Claude key is set, the server falls back to **Claude**. If no AI is available, the browser answers from a built-in keyword-based offline answer engine and labels it "Offline answer".
5. **Safety:** request body capped at ~100 KB, history limited to the last 20 messages, clear error codes (`no_key`, `bad_key`, `rate_limited`).
6. **Context:** each chat request also sends the current city and its India/US AQI, so the bot knows what the user is looking at.
7. **Campus Board:** activities are stored in `localStorage` (no database). For each activity, it finds the forecast hour closest to the event time and shows predicted AQI with a verdict ("Good to go", "Lower the intensity", "Move indoors"). Strenuous activities use a stricter limit (AQI 100 vs 150). It can move your event to the cleanest daylight hour.
8. **Login is a demo:** it stores name and email in the browser only and says so on screen. A real system needs a backend with hashed passwords; that's future scope.
9. **Deployment:** Render free plan, configured in `render.yaml`: build = `npm ci && npm run build`, start = `npm start`. Secrets set in Render's Environment settings: `GEMINI_API_KEY` (chatbot), `WAQI_TOKEN` (station data), optional `ANTHROPIC_API_KEY`.
10. **Air endpoints** (`server/airStations.js`): `/api/air/station` (city reading), `/api/air/near` (map pins), `/api/air/batch` (state map). All cached 10 minutes.

**Likely judge questions**

| Question | Your answer |
| --- | --- |
| How does the chatbot get live data? | Tool calling: the AI asks our server to run `get_weather_and_air`; the server fetches weather from Open-Meteo and the ground-station reading from WAQI, and the AI answers with real numbers. |
| Which AI model? Where is it called from? | Google Gemini 3.5 Flash via `generativelanguage.googleapis.com`, called only from our server with the `GEMINI_API_KEY`. Claude is the backup. |
| Why did the chatbot fail on college Wi-Fi? | That network forces traffic through a proxy that Node ignores. The dev server now reads the proxy setting and routes API calls through it. Render has no proxy. |
| Where is the API key? Is it safe? | Only on the server as an environment variable on Render; never sent to the browser, never in Git. |
| Why no database? | For this prototype, the per-user data (campus events, profile, theme) fits in localStorage. Next step: a database (e.g. PostgreSQL/Firebase) so campus events are shared between students. |
| What if the AI service is down? | Falls back to the second provider, then to the offline answer engine, so the chat never breaks. |
| Why Render? | Free hosting that runs a Node server (needed for the secret key), auto-deploys from GitHub. |
| Why is the first load slow? | Render's free plan sleeps after inactivity; a paid plan or a ping service keeps it awake. |

---

## 8. Questions any of you may get

**Did you use AI tools to build this?**
Answer honestly. Judges respect it and can usually tell anyway. Suggested answer: *"Yes, we used AI coding assistants (Claude) to speed up development, like most teams today. We designed the features, decided the AQI logic and data sources, tested everything, and each of us can explain how our part works."* Then prove it by explaining your section well. Do not claim you wrote every line by hand.

**What are the limitations?**
- The 24-hour average is the calibrated model averaged over 24 h (WAQI gives no station history); towns with no station within 60 km show model estimates, clearly labelled.
- India AQI is computed from 3 of the 8 CPCB pollutants.
- Campus Board and login are browser-only (no shared database yet).
- The state map shows each state's main city, not a state-wide average; 7 states have no reporting station.
- Free hosting sleeps when idle.

**What is the future scope?**
1. Real accounts and a shared database so campus events are visible to all students.
2. Push notifications: "AQI in your area will cross 200 at 6 pm".
3. Machine-learning forecast trained on station history instead of scaling the model.
4. Health profiles (asthma, elderly, kids) that personalise thresholds.
5. Hindi and regional-language support.
6. A mobile app (PWA) that works offline.

**What makes it different from other AQI apps?**
Other apps show a number. AirAware tells you **what to do**: the best time to go out, whether your planned group activity is safe, and answers in plain language through an AI that checks live data. It also explains India vs US AQI, which confuses most people.

**What is the social impact?**
Students and outdoor workers can cut their exposure by choosing cleaner hours; schools and colleges can plan sports and events safely.

---

## 9. Demo script (about 4 minutes)

Open the live link 2 minutes early. Have the local version (`npm run dev`) ready as backup.

1. **Member 1, about 45 s.** Give the pitch. Show Live Monitoring for Jaipur: the gauge, AirBuddy's mood, then switch to dark mode.
2. **Member 2, about 60 s.** Search "Delhi". Point out India AQI vs US AQI, click the switch, and explain "same air, different rulers". Open Compare: Jaipur vs Delhi.
3. **Member 3, about 60 s.** Scroll to the Regional AQI Map and the 7-day trend. Open Outdoor Planner, pick Running, 45 min, and explain how it picked the time.
4. **Member 4, about 60 s.** Open India vs US AQI and ask AirBuddy "What's the air like in Mumbai right now?", then explain the tool calling. Open Campus Board and post an activity to show the predicted AQI.
5. **Anyone, 15 s.** Close: "AirAware turns air data into decisions. Thank you."

**Before you go on stage**
- [ ] The live site is awake and loads Jaipur.
- [ ] The AI key on Render is valid (ask AirBuddy one question; the answer must **not** end with "Offline answer").
- [ ] Each member has read their section twice and practised their table of questions out loud.
- [ ] Laptop charged, hotspot ready in case the venue Wi-Fi is bad.
