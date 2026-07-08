// Custom cursor: core dot + lagging ring, magnetic near
// [data-magnetic] targets. Disabled on touch / reduced motion.
import { useEffect, useRef } from 'react';
import { isCoarse, prefersReducedMotion } from '../store.js';

export default function Cursor() {
  const dot = useRef();
  const ring = useRef();

  useEffect(() => {
    if (isCoarse || prefersReducedMotion) return;
    document.documentElement.classList.add('has-cursor');
    let mx = -100, my = -100;    // mouse
    let rx = -100, ry = -100;    // ring (lagged)
    let scale = 1, tScale = 1;
    let raf;

    const move = (e) => {
      mx = e.clientX; my = e.clientY;
      // magnetic pull toward nearby interactive targets
      const el = e.target.closest?.('[data-magnetic]');
      if (el) {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        mx += (cx - mx) * 0.35;
        my += (cy - my) * 0.35;
        tScale = 2.4;
        el.style.transform = `translate(${(e.clientX - cx) * 0.18}px, ${(e.clientY - cy) * 0.18}px)`;
        if (el !== move._last && move._last) move._last.style.transform = '';
        move._last = el;
      } else {
        tScale = 1;
        if (move._last) { move._last.style.transform = ''; move._last = null; }
      }
    };

    const tick = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      scale += (tScale - scale) * 0.2;
      if (dot.current) dot.current.style.transform = `translate(${mx}px, ${my}px)`;
      if (ring.current) ring.current.style.transform = `translate(${rx}px, ${ry}px) scale(${scale})`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', move);
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);

  if (isCoarse || prefersReducedMotion) return null;
  return (
    <div aria-hidden="true">
      <div ref={dot} className="cursor-dot" />
      <div ref={ring} className="cursor-ring" />
    </div>
  );
}
