// SCENE 4 — EXPLODED VIEW overlay (p 0.70 → 0.92)
// Layer labels live in 3D (drei <Html> in Console); this is the
// framing copy for the teardown.
import { useRef } from 'react';
import { useProgressEffect } from '../../useProgressEffect.js';
import { win, smooth } from '../../ranges.js';

export default function Exploded() {
  const root = useRef();

  useProgressEffect((p) => {
    if (!root.current) return;
    const vis = win(p, 0.725, 0.775, 0.885, 0.925);
    root.current.style.opacity = vis;
    root.current.style.visibility = vis > 0.01 ? 'visible' : 'hidden';
    root.current.style.setProperty('--reveal', `${(1 - smooth(p, 0.735, 0.79)) * 110}%`);
  });

  return (
    <section ref={root} className="overlay exploded-overlay" aria-label="Inside POCKET">
      <div className="exploded-head">
        <span className="kicker">TEARDOWN</span>
        <h2>
          <span className="line">EVERY LAYER,</span>
          <span className="line">CONSIDERED.</span>
        </h2>
        <p className="exploded-sub">
          Seven serviceable layers. No glue, no proprietary screws —
          engineered to be opened, repaired, and kept for decades.
        </p>
      </div>
      <div className="exploded-index mono" aria-hidden="true">
        FIG. 04 — POCKET INTERNALS
      </div>
    </section>
  );
}
