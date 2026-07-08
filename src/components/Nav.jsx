// Floating glass pill nav — active item is a solid white pill,
// SHOP is the single blue accent. Inverts ink over the white scene.
import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useProgressEffect } from '../useProgressEffect.js';
import { whiteAmount } from '../ranges.js';

const ITEMS = ['HOME', 'COMMUNITY', 'ABOUT'];

export default function Nav({ loaded }) {
  const [active, setActive] = useState('HOME');
  const root = useRef();

  useProgressEffect((p) => {
    if (root.current) root.current.dataset.light = whiteAmount(p) > 0.5 ? '1' : '0';
  });

  return (
    <motion.nav
      ref={root}
      className="nav"
      aria-label="Primary"
      initial={{ y: -70, opacity: 0 }}
      animate={loaded ? { y: 0, opacity: 1 } : {}}
      transition={{ delay: 0.4, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="nav-seg">
        {ITEMS.map((it) => (
          <button
            key={it}
            type="button"
            data-magnetic
            className={`nav-item ${active === it ? 'is-active' : ''}`}
            onClick={() => setActive(it)}
          >
            {active === it && <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span className="nav-label">{it}</span>
          </button>
        ))}
      </div>
      <div className="nav-seg">
        <button type="button" data-magnetic className="nav-item nav-shop">
          <span className="nav-label">SHOP</span>
        </button>
      </div>
      <div className="nav-seg">
        <button type="button" data-magnetic className="nav-item" aria-label="Search">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" />
          </svg>
        </button>
        <button type="button" data-magnetic className="nav-item">
          <span className="nav-label">DISCOVER</span>
        </button>
        <button type="button" data-magnetic className="nav-item nav-avatar" aria-label="Account">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6" />
          </svg>
        </button>
      </div>
    </motion.nav>
  );
}
