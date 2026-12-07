// Line icon set (24×24, stroke-based, scales with font-size via 1em).
// Used everywhere instead of emoji so the UI looks consistent across platforms.
const P = {
  // navigation / UI
  home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M10 21v-6h4v6" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  compare: <><path d="M7 4 3 8l4 4" /><path d="M3 8h14" /><path d="m17 12 4 4-4 4" /><path d="M21 16H7" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  chart: <><path d="M3 3v18h18" /><path d="m7 15 4-4 3 3 5-6" /></>,
  scale: <><path d="M12 3v18M5 21h14" /><path d="M4 7h16" /><path d="m4 7-2.5 6a3 3 0 0 0 5 0L4 7Z" /><path d="m20 7-2.5 6a3 3 0 0 0 5 0L20 7Z" /></>,
  book: <><path d="M4 19.5V5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2Z" /><path d="M4 19.5A2 2 0 0 0 6 21h14" /></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  'panel-close': <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18" /><path d="m16 15-3-3 3-3" /></>,
  'panel-open': <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18" /><path d="m14 9 3 3-3 3" /></>,
  'map-pin': <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>,
  crosshair: <><circle cx="12" cy="12" r="8" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" /></>,
  'chevron-down': <path d="m6 9 6 6 6-6" />,
  'chevron-up': <path d="m18 15-6-6-6 6" />,
  'arrow-right': <path d="M5 12h14M13 6l6 6-6 6" />,
  'arrow-up-right': <path d="M7 17 17 7M8 7h9v9" />,
  download: <><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></>,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  check: <path d="M20 6 9 17l-5-5" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 16v-4M12 8h.01" /></>,
  alert: <><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4M12 17h.01" /></>,
  'alert-circle': <><circle cx="12" cy="12" r="9" /><path d="M12 8v4M12 16h.01" /></>,
  ban: <><circle cx="12" cy="12" r="9" /><path d="m5.6 5.6 12.8 12.8" /></>,
  sparkle: <path d="M12 3l1.9 5.6L19.5 10.5 13.9 12.4 12 18l-1.9-5.6L4.5 10.5l5.6-1.9Z" />,
  star: <path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9Z" />,
  sliders: <><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3" /><path d="M1 14h6M9 8h6M17 16h6" /></>,
  reset: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></>,
  message: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />,
  send: <><path d="M22 2 11 13" /><path d="M22 2 15 22l-4-9-9-4Z" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
  pencil: <><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /></>,

  // weather
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />,
  cloud: <path d="M17.5 19H8a6 6 0 1 1 5.7-7.9h.8a4.5 4.5 0 0 1 3 7.9Z" />,
  'cloud-sun': <><path d="M12 2v2M4.9 4.9l1.4 1.4M20 12h2M19.1 4.9l-1.4 1.4" /><path d="M15.9 13A4 4 0 0 0 8.3 9.6" /><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z" /></>,
  'cloud-moon': <><path d="M13 16a3 3 0 0 1 0 6H7a5 5 0 1 1 4.9-6Z" /><path d="M10.1 9A6 6 0 0 1 16 4a4.2 4.2 0 0 0 6 6 6 6 0 0 1-3 5.2" /></>,
  fog: <><path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2" /><path d="M16 17H7M17 21H9" /></>,
  drizzle: <><path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2" /><path d="M8 19v1M8 14v1M16 19v1M16 14v1M12 21v1M12 16v1" /></>,
  rain: <><path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2" /><path d="M16 14v6M8 14v6M12 16v6" /></>,
  snow: <><path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2" /><path d="M8 15h.01M8 19h.01M12 17h.01M12 21h.01M16 15h.01M16 19h.01" /></>,
  storm: <><path d="M6 16.3A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 .5 9" /><path d="m13 12-3 5h4l-3 5" /></>,
  droplet: <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5S12.5 5 12 2.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7Z" />,
  wind: <><path d="M12.8 19.6A2 2 0 1 0 14 16H2" /><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2" /><path d="M9.8 4.4A2 2 0 1 1 11 8H2" /></>,

  // health / pollution
  lungs: <><path d="M12 3v8" /><path d="M12 11c-1.5 0-3-1.5-3-3.5" /><path d="M12 11c1.5 0 3-1.5 3-3.5" /><path d="M9 7.5C6 6 3 9 3 14c0 4 1 7 4 7s3-2 3-4v-6.5" /><path d="M15 7.5c3-1.5 6 1.5 6 6.5 0 4-1 7-4 7s-3-2-3-4v-6.5" /></>,
  heart: <path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z" />,
  brain: <><path d="M12 5a3 3 0 1 0-5.9.8A3.5 3.5 0 0 0 4 12a3.5 3.5 0 0 0 2 6.3A3 3 0 0 0 12 19Z" /><path d="M12 5a3 3 0 1 1 5.9.8A3.5 3.5 0 0 1 20 12a3.5 3.5 0 0 1-2 6.3A3 3 0 0 1 12 19Z" /><path d="M12 5v14" /></>,
  baby: <><circle cx="12" cy="12" r="9" /><path d="M9 12h.01M15 12h.01" /><path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5" /><path d="M12 3a2 2 0 0 0 0 4" /></>,
  mask: <><path d="M4 9c3-1 5-1.5 8-1.5S17 8 20 9v4c0 3.5-4 6-8 6s-8-2.5-8-6Z" /><path d="M4 10 1.5 8M20 10l2.5-2M8 12h8M8.5 15h7" /></>,
  car: <><path d="M5 17H3v-5l2-5h14l2 5v5h-2" /><path d="M3 12h18" /><circle cx="7.5" cy="17" r="2" /><circle cx="16.5" cy="17" r="2" /><path d="M9.5 17h5" /></>,
  factory: <><path d="M2 21V10l6 4V10l6 4V4h4l2 17Z" /><path d="M7 18h1M12 18h1M17 18h1" /></>,
  flame: <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.3.3 1.6 1.3 2.8 2.5 2.8Z" />,
  leaf: <><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z" /><path d="M2 21c0-3 1.9-5.4 5.2-6C9.6 14.5 11.5 13 13 11" /></>,
  sprout: <><path d="M7 20h10M12 20v-8" /><path d="M12 12C12 8 9 6 5 6c0 4 3 6 7 6Z" /><path d="M12 12c0-3 2-5 6-5 0 3-2 5-6 5Z" /></>,
  city: <><path d="M3 21h18" /><path d="M5 21V8l6-3v16" /><path d="M11 21V10h8v11" /><path d="M8 10v.01M8 14v.01M8 18v.01M15 14v.01M15 18v.01" /></>,
  fireworks: <><path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8" /><circle cx="12" cy="12" r="1.5" /></>,
  window: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M12 3v18M3 12h18" /></>,
  fan: <><circle cx="12" cy="12" r="2" /><path d="M12 10c0-4 1-7 4-7s3 4 0 6.5" /><path d="M14 12c4 0 7 1 7 4s-4 3-6.5 0" /><path d="M12 14c0 4-1 7-4 7s-3-4 0-6.5" /><path d="M10 12c-4 0-7-1-7-4s4-3 6.5 0" /></>,

  // moods
  smile: <><circle cx="12" cy="12" r="9" /><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" /></>,
  'smile-slight': <><circle cx="12" cy="12" r="9" /><path d="M9 15c.8.6 1.8 1 3 1s2.2-.4 3-1M9 9h.01M15 9h.01" /></>,
  meh: <><circle cx="12" cy="12" r="9" /><path d="M8 15h8M9 9h.01M15 9h.01" /></>,

  // activities
  walk: <><circle cx="13" cy="4" r="2" /><path d="m9 21 2.5-6 2.5 2v4" /><path d="M11.5 15 10 9.5l3-1.5 2 3 3 1" /><path d="M10 9.5 7 12" /></>,
  run: <><circle cx="15" cy="4" r="2" /><path d="m5 20 4-2 2-3" /><path d="m11 15 3 2 1 4" /><path d="M8 9.5 11 7l4 1.5 1.5 3L20 12" /><path d="m11 7-.5 5 .5 3" /></>,
  bike: <><circle cx="5.5" cy="17.5" r="3.5" /><circle cx="18.5" cy="17.5" r="3.5" /><circle cx="15" cy="5" r="1" /><path d="M12 17.5V14l-3-3 4-3 2 3h2" /></>,
  ball: <><circle cx="12" cy="12" r="9" /><path d="m12 7 4 3-1.5 4.5h-5L8 10Z" /><path d="M12 3v4M16 10l4.5-1.5M14.5 14.5 17 19M9.5 14.5 7 19M8 10 3.5 8.5" /></>,
  handshake: <><path d="m11 17 2 2a1 1 0 1 0 3-3" /><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.9-3.9a3 3 0 0 0-4.2 0l-.9.9a1 1 0 1 1-3-3l2.8-2.8a5.8 5.8 0 0 1 7.1-.9l.5.3a4 4 0 0 0 2.6.6H21" /><path d="m21 3 1 11h-2" /><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" /><path d="M3 4h8" /></>,
  dumbbell: <><path d="M6.5 6.5 17.5 17.5" /><path d="m21 21-1-1M3 3l1 1" /><path d="m18 22 4-4M2 6l4-4M3 10l7-7M14 21l7-7" /></>,
  route: <><circle cx="6" cy="19" r="3" /><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" /><circle cx="18" cy="5" r="3" /></>,
  backpack: <><path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M8 14h8M8 18h8" /></>,
};

export default function Icon({ name, size, className = '', title, strokeWidth = 2, ...rest }) {
  if (name === 'flag-in' || name === 'flag-us') return <Flag name={name} className={className} title={title} />;
  const body = P[name];
  if (!body) return null;
  return (
    <svg
      className={`icon ${className}`}
      viewBox="0 0 24 24"
      width={size || '1em'}
      height={size || '1em'}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      {...rest}
    >
      {title && <title>{title}</title>}
      {body}
    </svg>
  );
}

// Small rectangular flags for the India / US AQI switches
function Flag({ name, className, title }) {
  const common = { className: `icon icon-flag ${className}`, viewBox: '0 0 30 20', width: '1.35em', height: '0.9em', 'aria-hidden': title ? undefined : true };
  if (name === 'flag-in') {
    return (
      <svg {...common}>
        {title && <title>{title}</title>}
        <rect width="30" height="20" rx="2" fill="#fff" />
        <path d="M2 0h26a2 2 0 0 1 2 2v4.67H0V2a2 2 0 0 1 2-2Z" fill="#FF9933" />
        <path d="M0 13.33h30V18a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2Z" fill="#138808" />
        <circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" strokeWidth=".8" />
        <circle cx="15" cy="10" r=".6" fill="#000080" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      {title && <title>{title}</title>}
      <rect width="30" height="20" rx="2" fill="#fff" />
      {[0, 2, 4, 6].map((i) => <rect key={i} y={i * 3.08} width="30" height="1.54" fill="#B22234" />)}
      <rect y="18.46" width="30" height="1.54" fill="#B22234" />
      <rect width="13" height="10.77" fill="#3C3B6E" />
    </svg>
  );
}
