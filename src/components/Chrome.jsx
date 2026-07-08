// Fixed backdrop layers behind the canvas: stage color (black↔white
// inversion), 3-column vitrine panels with dotted texture, and the
// giant hero wordmark that reads through the panel gaps.
import { useRef } from 'react';
import { useProgressEffect } from '../useProgressEffect.js';
import { whiteAmount, win, smooth } from '../ranges.js';

const BLACK = [10, 10, 11];
const WHITE = [236, 236, 236];

export default function Chrome() {
  const bg = useRef();
  const panels = useRef();
  const mark = useRef();
  const markLight = useRef();

  useProgressEffect((p) => {
    const w = whiteAmount(p);
    if (bg.current) {
      const c = BLACK.map((b, i) => Math.round(b + (WHITE[i] - b) * w));
      bg.current.style.backgroundColor = `rgb(${c.join(',')})`;
      // expanding-light feel: radial highlight grows with the wipe
      bg.current.style.setProperty('--wipe', `${w * 150}%`);
    }
    if (panels.current) {
      panels.current.style.opacity = (1 - w) * (1 - smooth(p, 0.9, 0.96) * 0.5);
    }
    if (mark.current) {
      const o = 1 - smooth(p, 0.09, 0.16);
      mark.current.style.opacity = o * 0.9;
      mark.current.style.transform = `translateY(${p * -180}px) scale(${1 + p * 0.4})`;
    }
    if (markLight.current) {
      // light-section wordmark, occluded by the floating consoles
      const o = win(p, 0.49, 0.545, 0.645, 0.695);
      markLight.current.style.opacity = o;
      markLight.current.style.transform = `translateX(-50%) translateY(${(1 - o) * 30}%)`;
    }
  });

  return (
    <>
      <div ref={bg} className="stage-bg" aria-hidden="true">
        <div className="stage-wipe" />
      </div>
      <div ref={panels} className="stage-panels" aria-hidden="true">
        <div className="panel" /><div className="panel" /><div className="panel" />
      </div>
      <div ref={mark} className="hero-wordmark" aria-hidden="true">POCKET</div>
      <div ref={markLight} className="big-wordmark" aria-hidden="true">POCKET</div>
      <div className="grain" aria-hidden="true" />
    </>
  );
}
