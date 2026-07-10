// SCENE 2 — DOCK & GAME-SCREEN SWAP overlay (p 0.15 → 0.45)
// The device stays planted; the library flips around it.
import { useRef, useMemo } from 'react';
import { useProgressEffect } from '../../useProgressEffect.js';
import { getGameFrames } from '../../pixels.js';
import { SWAP, range, smooth, win, clamp01 } from '../../ranges.js';

export default function Tribute() {
  const root = useRef();
  const head = useRef();
  const left = useRef();
  const right = useRef();
  const titleEl = useRef();
  const tagEl = useRef();
  const dots = useRef([]);
  const frames = useMemo(() => getGameFrames(), []);

  useProgressEffect((p) => {
    if (!root.current) return;
    const vis = win(p, 0.13, 0.175, 0.33, 0.368);
    root.current.style.opacity = vis;
    root.current.style.visibility = vis > 0.01 ? 'visible' : 'hidden';
    root.current.style.pointerEvents = vis > 0.5 ? 'auto' : 'none';
    if (head.current) {
      const inA = smooth(p, 0.135, 0.185);
      head.current.style.setProperty('--reveal', `${(1 - inA) * 110}%`);
    }

    // active game index tracks the rig's swap math — the label flips
    // only once the pixel-dissolve has visually completed (~frac 0.8)
    const f = clamp01(range(p, SWAP[0], SWAP[1])) * 3;
    const base = Math.min(2, Math.floor(f));
    const frac = f - base;
    const i = Math.min(3, frac > 0.8 ? base + 1 : base);

    const prev = frames.games[(i + 3) % 4];
    const next = frames.games[(i + 1) % 4];
    if (left.current) {
      left.current.src = prev.url;
      left.current.parentElement.style.transform =
        `translateY(-50%) translateX(${-14 + frac * 10}%) rotate(-4deg)`;
    }
    if (right.current) {
      right.current.src = next.url;
      right.current.parentElement.style.transform =
        `translateY(-50%) translateX(${14 - frac * 10}%) rotate(4deg)`;
    }
    if (titleEl.current) {
      titleEl.current.textContent = frames.meta[i].title;
      tagEl.current.textContent = frames.meta[i].tag;
    }
    dots.current.forEach((d, di) => d && d.classList.toggle('on', di === i));
  });

  return (
    <section ref={root} className="overlay tribute-overlay" aria-label="A tribute to portable gaming">
      <div className="tribute-head" ref={head}>
        <span className="kicker">THE LIBRARY</span>
        <h2>
          <span className="line">A TRIBUTE TO</span>
          <span className="line">PORTABLE GAMING</span>
        </h2>
      </div>

      <div className="tribute-blurb">
        <p>
          A multi-video-game-system handheld console with a built-in
          synthesizer and sequencer. Every cartridge era, one pocket.
        </p>
        <button className="pill ghost" data-magnetic type="button">
          Read more <span className="arr">→</span>
        </button>
      </div>

      {/* flanking library posters (recessed, parallax) */}
      <figure className="poster poster-l" aria-hidden="true">
        <img ref={left} alt="" />
      </figure>
      <figure className="poster poster-r" aria-hidden="true">
        <img ref={right} alt="" />
      </figure>

      <button className="lib-arrow lib-arrow-l" data-magnetic aria-label="Previous game">←</button>
      <button className="lib-arrow lib-arrow-r" data-magnetic aria-label="Next game">→</button>

      <div className="lib-status">
        <div className="lib-meta">
          <strong ref={titleEl}>CLOUD RUNNER</strong>
          <span ref={tagEl} className="mono">PLATFORM · 1989</span>
        </div>
        <div className="lib-dots" role="presentation">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} ref={(el) => (dots.current[i] = el)} className={i === 0 ? 'on' : ''} />
          ))}
        </div>
      </div>
    </section>
  );
}
