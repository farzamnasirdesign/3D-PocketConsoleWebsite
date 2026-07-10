// SCENE 5 — FOOTER / CTA overlay (p 0.92 → 1.00)
import { useRef } from 'react';
import { useProgressEffect } from '../../useProgressEffect.js';
import { smooth } from '../../ranges.js';

export default function Footer() {
  const root = useRef();

  useProgressEffect((p) => {
    if (!root.current) return;
    const vis = smooth(p, 0.945, 0.985);
    root.current.style.opacity = vis;
    root.current.style.visibility = vis > 0.01 ? 'visible' : 'hidden';
    root.current.style.pointerEvents = vis > 0.5 ? 'auto' : 'none';
    root.current.style.setProperty('--reveal', `${(1 - vis) * 110}%`);
  });

  return (
    <footer ref={root} className="overlay footer-overlay" aria-label="Closing">
      <div className="footer-close">
        <span className="kicker">POCKET · 2026</span>
        <h2>
          <span className="line">NOSTALGIA,</span>
          <span className="line dim">ENGINEERED.</span>
        </h2>
        <button className="pill solid-blue" data-magnetic type="button">
          Buy POCKET — $219 <span className="arr">→</span>
        </button>
      </div>

      <nav className="footer-nav" aria-label="Footer">
        <div className="footer-col">
          <span className="mono footer-h">PRODUCT</span>
          <a href="#specs">Specs</a>
          <a href="#dock">Dock</a>
          <a href="#accessories">Accessories</a>
        </div>
        <div className="footer-col">
          <span className="mono footer-h">COMPANY</span>
          <a href="#about">About</a>
          <a href="#support">Support</a>
          <a href="#press">Press</a>
        </div>
        <div className="footer-col">
          <span className="mono footer-h">FOLLOW</span>
          <a href="#x">X / Twitter</a>
          <a href="#ig">Instagram</a>
          <a href="#yt">YouTube</a>
        </div>
      </nav>

      <p className="fine">
        © 2026 POCKET. A concept study — original hardware design, original pixel art.
        No affiliation with any console manufacturer.
      </p>
    </footer>
  );
}
