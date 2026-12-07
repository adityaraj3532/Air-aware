import { useMemo, useState } from 'react';
import Icon from './Icon.jsx';

// Practical tips for breathing cleaner air. Each tip says when it applies:
//   always  – good advice on any day
//   clean   – only when outdoor air is clean (AQI <= 100), e.g. airing the house
//   polluted – when outdoor air is bad (AQI > 100)
//   severe  – when outdoor air is very bad (AQI > 200)
const TIPS = [
  // Indoor plants
  { cat: 'plants', icon: 'sprout', when: 'always', title: 'Keep a few easy indoor plants',
    text: 'Snake plant, money plant (pothos), areca palm, spider plant and peace lily are hardy and easy to grow indoors. They make a room feel fresher and add a little humidity.' },
  { cat: 'plants', icon: 'leaf', when: 'always', title: 'Tulsi and aloe vera for the balcony',
    text: 'Tulsi and aloe vera grow well in Indian homes with sunlight and need little care. A green balcony also traps some dust before it comes inside.' },
  { cat: 'plants', icon: 'info', when: 'always', title: 'Plants help, but only a little',
    text: 'Honest fact: you would need hundreds of plants to clean a room of fine dust (PM2.5). Use plants for a fresher home, and an air purifier for real protection on bad days.' },
  { cat: 'plants', icon: 'droplet', when: 'always', title: "Don't overwater",
    text: 'Soggy soil grows mould, which is bad for your lungs. Water when the top soil is dry and keep pots on trays.' },

  // Home air
  { cat: 'home', icon: 'window', when: 'clean', title: 'Open windows now',
    text: 'The air outside is clean right now. Open windows on opposite sides for 15–20 minutes to flush out cooking smoke and stale indoor air.' },
  { cat: 'home', icon: 'window', when: 'polluted', title: 'Keep windows and doors shut',
    text: 'Outdoor air is polluted. Keep windows closed, especially early morning and late evening when pollution is usually highest. Air out the house when the AQI drops.' },
  { cat: 'home', icon: 'fan', when: 'polluted', title: 'Run an air purifier with a HEPA filter',
    text: 'A HEPA purifier sized for your room removes most PM2.5. Keep doors closed while it runs and change the filter on time. This is the single most effective indoor step.' },
  { cat: 'home', icon: 'flame', when: 'always', title: 'Use the kitchen exhaust',
    text: 'Cooking, especially frying and tadka, can make indoor air worse than outside. Turn on the chimney or exhaust fan, or open a kitchen window if the air outside is clean.' },
  { cat: 'home', icon: 'ban', when: 'always', title: 'Avoid smoke indoors',
    text: 'Skip incense sticks, mosquito coils, candles and smoking inside. They release the same fine particles you are trying to avoid.' },
  { cat: 'home', icon: 'home', when: 'always', title: 'Wet-mop instead of sweeping',
    text: 'Dry sweeping throws settled dust back into the air. Wet-mop floors and wipe surfaces with a damp cloth.' },

  // Outdoors
  { cat: 'outdoor', icon: 'mask', when: 'polluted', title: 'Wear an N95 mask outside',
    text: 'Cloth and surgical masks do not stop PM2.5. A well-fitting N95 or N99 mask does. It must seal around the nose and chin.' },
  { cat: 'outdoor', icon: 'clock', when: 'polluted', title: 'Pick a cleaner hour',
    text: 'Use the Outdoor Planner to find the cleanest time today. Move runs and sports there, or indoors.' },
  { cat: 'outdoor', icon: 'run', when: 'severe', title: 'Skip hard exercise outside',
    text: 'During exercise you breathe much more air, so you inhale more pollution. Do yoga or a workout indoors until the air improves.' },
  { cat: 'outdoor', icon: 'car', when: 'always', title: 'Keep car windows up in traffic',
    text: 'Traffic air is the dirtiest. Set the car AC to recirculate mode in heavy traffic.' },
  { cat: 'outdoor', icon: 'walk', when: 'always', title: 'Walk on quieter streets',
    text: 'Pollution drops quickly a block or two away from busy roads. Choose parks and side streets for walks.' },

  // Body
  { cat: 'body', icon: 'droplet', when: 'always', title: 'Stay hydrated',
    text: 'Water keeps the lining of your nose and throat moist, which helps trap and clear particles.' },
  { cat: 'body', icon: 'heart', when: 'always', title: 'Eat antioxidant-rich food',
    text: 'Fruits and vegetables like amla, citrus, guava, spinach and tomatoes support your body against the stress pollution causes.' },
  { cat: 'body', icon: 'lungs', when: 'polluted', title: 'Steam and saline rinse',
    text: 'Steam inhalation or a saline nasal rinse after coming home can relieve irritation in the nose and throat.' },
  { cat: 'body', icon: 'alert', when: 'polluted', title: 'Know the warning signs',
    text: 'Coughing, wheezing, chest tightness or breathlessness? Go indoors. People with asthma should keep their inhaler handy and see a doctor if symptoms do not settle.' },
];

const CATS = [
  { id: 'all', label: 'All tips', icon: 'sparkle' },
  { id: 'plants', label: 'Indoor plants', icon: 'sprout' },
  { id: 'home', label: 'Home air', icon: 'home' },
  { id: 'outdoor', label: 'Going out', icon: 'walk' },
  { id: 'body', label: 'Your body', icon: 'heart' },
];

function applies(when, aqi) {
  if (when === 'always') return true;
  if (when === 'clean') return aqi <= 100;
  if (when === 'polluted') return aqi > 100;
  if (when === 'severe') return aqi > 200;
  return true;
}

export default function CleanAirCorner({ aqi = 0, place, color, showTitle = true }) {
  const [cat, setCat] = useState('all');

  // Show tips that fit today's air; urgent ones ("do this now") first
  const tips = useMemo(() => {
    const list = TIPS.filter((t) => applies(t.when, aqi) && (cat === 'all' || t.cat === cat));
    const urgent = (t) => (t.when === 'always' ? 0 : 1);
    return [...list].sort((a, b) => urgent(b) - urgent(a));
  }, [aqi, cat]);

  const headline = aqi <= 100
    ? 'The air outside is fairly clean today. A good day to air out your home.'
    : aqi <= 200
      ? 'Air is moderately polluted. Keep indoor air clean and limit long outdoor exertion.'
      : 'Air is unhealthy. Protect your indoor air and go out only when needed.';

  return (
    <section className="clean-corner card" style={{ '--lvl': color }}>
      <div className="cc-head">
        <span className="cc-badge"><Icon name="sprout" /></span>
        <div>
          {showTitle && <p className="eyebrow">Clean air corner</p>}
          <h2>{showTitle ? 'Simple ways to breathe cleaner air' : `Today in ${place || 'your city'}: AQI ${aqi}`}</h2>
          <p className="cc-sub">{headline}{showTitle && place ? ` (${place}, AQI ${aqi})` : ''}</p>
        </div>
      </div>

      <div className="cc-tabs" role="tablist" aria-label="Tip categories">
        {CATS.map((c) => (
          <button key={c.id} type="button" role="tab" aria-selected={cat === c.id}
            className={cat === c.id ? 'on' : ''} onClick={() => setCat(c.id)}>
            <Icon name={c.icon} /> {c.label}
          </button>
        ))}
      </div>

      <div className="cc-grid" key={cat}>
        {tips.map((t, i) => (
          <article key={t.title} className={`cc-tip ${t.when !== 'always' ? 'now' : ''}`} style={{ animationDelay: `${i * 45}ms` }}>
            <div className="cc-tip-top">
              <span className="cc-ico"><Icon name={t.icon} /></span>
              {t.when !== 'always' && <span className="cc-now">Do this now</span>}
            </div>
            <h3>{t.title}</h3>
            <p>{t.text}</p>
          </article>
        ))}
      </div>
      <p className="cc-foot"><Icon name="info" /> General guidance, not medical advice. Tips marked "Do this now" are picked for today's air.</p>
    </section>
  );
}
