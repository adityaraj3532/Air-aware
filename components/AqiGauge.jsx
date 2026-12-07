import { useEffect, useRef, useState } from 'react';

// Animates a number from its previous value to the new one (ease-out), e.g. 0 -> 164 on first load.
function useCountUp(target, duration = 1100) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(a + (target - a) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
      else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); from.current = target; };
  }, [target, duration]);
  return shown;
}

export default function AqiGauge({ value, color, label = 'INDIA AQI' }) {
  const circumference = 364.42;
  const shown = useCountUp(Math.max(0, Number(value) || 0));
  const clampedValue = Math.max(0, Math.min(500, shown));
  const dashOffset = circumference * (1 - clampedValue / 500);

  return (
    <div className="gauge" style={{ '--gauge-color': color }}>
      <span className="gauge-glow" aria-hidden="true" />
      <svg viewBox="0 0 140 140" aria-hidden="true">
        <circle cx="70" cy="70" r="58" className="track" />
        <circle
          cx="70" cy="70" r="58" className="progress"
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: dashOffset,
            stroke: color || undefined,
            transition: 'stroke 0.4s ease',
          }}
        />
      </svg>
      <div className="gauge-inner">
        <span className="gauge-num" aria-label={String(value)}>{shown}</span>
        <span className="gauge-unit">{label}</span>
      </div>
    </div>
  );
}
