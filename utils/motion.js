// Site-wide motion helpers (no library):
//  - scroll reveal: cards and sections fade/slide in when they enter the screen
//  - cursor spotlight: cards get a soft glow that follows the mouse
//  - click ripple: buttons ripple from the point you click

const REVEAL = '.card, .section-title, .head-row, .data-source, .alert, .event, .station, .metric, .learn-card, .place, .hour, .day, .pollutant, .best-time, .data-table tbody tr';
const RIPPLE = 'button, .primary, .nav-btn';

export function startMotion() {
  if (typeof window === 'undefined') return;
  document.documentElement.classList.add('motion');

  // ---- Scroll reveal ----
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  const seen = new WeakSet();
  const scan = (root) => {
    const list = root.querySelectorAll ? root.querySelectorAll(REVEAL) : [];
    let i = 0;
    list.forEach((el) => {
      if (seen.has(el) || el.closest('.leaflet-container')) return;
      seen.add(el);
      el.classList.add('reveal');
      // stagger siblings that appear together
      el.style.setProperty('--reveal-delay', `${Math.min(i++, 8) * 55}ms`);
      io.observe(el);
    });
  };
  scan(document);
  let pending = false;
  new MutationObserver(() => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; scan(document); });
  }).observe(document.body, { childList: true, subtree: true });

  // ---- Cursor spotlight on cards ----
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('.card');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });

  // ---- Click ripple ----
  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest?.(RIPPLE);
    if (!btn || btn.disabled) return;
    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2;
    const dot = document.createElement('span');
    dot.className = 'ripple';
    dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    if (getComputedStyle(btn).position === 'static') btn.style.position = 'relative';
    btn.style.overflow = 'hidden';
    btn.appendChild(dot);
    dot.addEventListener('animationend', () => dot.remove());
  });
}
