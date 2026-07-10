// SCENE — DIVE (p 0.36 → 0.55): DOM layer for the fly-through.
// The flash covers the console→voxel-world swap; the HUD score
// ticks with scroll so the run feels "played".
import { useRef } from 'react';
import { useProgressEffect } from '../../useProgressEffect.js';
import { range, smooth, win } from '../../ranges.js';

export default function Dive() {
  const root = useRef();
  const flash = useRef();
  const score = useRef();

  useProgressEffect((p) => {
    if (flash.current) {
      // one hot pixel-flash exactly when the geometry swaps (p≈0.428)
      flash.current.style.opacity = win(p, 0.405, 0.428, 0.432, 0.452);
    }
    if (!root.current) return;
    const vis = win(p, 0.415, 0.45, 0.51, 0.545);
    root.current.style.opacity = vis;
    root.current.style.visibility = vis > 0.01 ? 'visible' : 'hidden';
    root.current.style.setProperty('--reveal', `${(1 - smooth(p, 0.425, 0.47)) * 110}%`);
    if (score.current) {
      const pts = Math.floor(range(p, 0.41, 0.53) * 12800 / 50) * 50;
      score.current.textContent = String(pts).padStart(6, '0');
    }
  });

  return (
    <>
      <div ref={flash} className="pix-flash" aria-hidden="true" />
      <section ref={root} className="overlay dive-overlay" aria-label="Inside the game">
        <div className="dive-head">
          <span className="kicker">GAME 01 · CLOUD RUNNER</span>
          <h2>
            <span className="line">STEP</span>
            <span className="line"><em>INSIDE.</em></span>
          </h2>
        </div>
        <div className="dive-hud mono" aria-hidden="true">
          <span className="hud-chip">WORLD 1-1</span>
          <span className="hud-score">SCORE <strong ref={score}>000000</strong></span>
        </div>
        <div className="dive-caption mono" aria-hidden="true">KEEP SCROLLING — KEEP RUNNING</div>
      </section>
    </>
  );
}
