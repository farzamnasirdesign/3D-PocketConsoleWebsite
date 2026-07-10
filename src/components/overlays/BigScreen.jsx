// SCENE 3 — DUAL CONSOLE / BIG SCREEN overlay (p 0.45 → 0.70)
// The museum-white inversion. Ink flips dark; wordmark returns light.
import { useRef } from 'react';
import { useProgressEffect } from '../../useProgressEffect.js';
import { win, smooth } from '../../ranges.js';

export default function BigScreen() {
  const root = useRef();

  useProgressEffect((p) => {
    if (!root.current) return;
    const vis = win(p, 0.575, 0.615, 0.685, 0.72);
    root.current.style.opacity = vis;
    root.current.style.visibility = vis > 0.01 ? 'visible' : 'hidden';
    root.current.style.pointerEvents = vis > 0.5 ? 'auto' : 'none';
    root.current.style.setProperty('--reveal', `${(1 - smooth(p, 0.585, 0.64)) * 110}%`);
  });

  return (
    <section ref={root} className="overlay big-overlay" aria-label="Play POCKET on the big screen">
      <div className="big-head">
        <span className="kicker dark">DOCK MODE</span>
        <h2>
          <span className="line">PLAY POCKET ON</span>
          <span className="line"><em>BIG SCREEN.</em></span>
        </h2>
        <p className="big-sub">
          1080p output over USB-C. Original display modes, zero lag,
          and every save comes with you.
        </p>
      </div>

      <button className="buy-ring" data-magnetic type="button" aria-label="Buy POCKET">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 7" />
        </svg>
        <span>BUY</span>
      </button>
    </section>
  );
}
