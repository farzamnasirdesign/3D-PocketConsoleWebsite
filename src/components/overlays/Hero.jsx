// SCENE 1 — HERO overlay (p 0.00 → 0.15)
import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useProgressEffect } from '../../useProgressEffect.js';
import { smooth } from '../../ranges.js';

const lineReveal = {
  hidden: { clipPath: 'inset(0 0 100% 0)', y: 24 },
  show: (i) => ({
    clipPath: 'inset(0 0 -8% 0)',
    y: 0,
    transition: { delay: 0.15 + i * 0.12, duration: 0.9, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function Hero({ loaded }) {
  const root = useRef();
  const hint = useRef();

  useProgressEffect((p) => {
    if (!root.current) return;
    const out = smooth(p, 0.06, 0.115);
    root.current.style.opacity = 1 - out;
    root.current.style.transform = `translateY(${out * -60}px)`;
    root.current.style.pointerEvents = p > 0.1 ? 'none' : 'auto';
    if (hint.current) hint.current.style.opacity = p > 0.012 ? 0 : 1;
  });

  return (
    <section ref={root} className="overlay hero-overlay" aria-label="POCKET — introduction">
      <motion.p
        className="hero-blurb"
        initial={{ opacity: 0, filter: 'blur(8px)', y: 12 }}
        animate={loaded ? { opacity: 1, filter: 'blur(0px)', y: 0 } : {}}
        transition={{ delay: 0.55, duration: 1 }}
      >
        A multi-video-game-system portable handheld. A digital audio
        workstation with a built-in synthesizer and sequencer. Crafted
        for the collectors who never stopped playing.
      </motion.p>

      <div className="hero-title">
        <motion.span className="kicker" initial={{ opacity: 0 }} animate={loaded ? { opacity: 1 } : {}} transition={{ delay: 0.35 }}>
          POCKET
        </motion.span>
        <h1>
          <motion.span className="line" custom={0} variants={lineReveal} initial="hidden" animate={loaded ? 'show' : 'hidden'}>
            REDEFINING NOSTALGIA.
          </motion.span>
          <motion.span className="line dim" custom={1} variants={lineReveal} initial="hidden" animate={loaded ? 'show' : 'hidden'}>
            ELEVATING PLAY.
          </motion.span>
        </h1>
      </div>

      <motion.div
        className="hero-feature"
        initial={{ opacity: 0, y: 16 }}
        animate={loaded ? { opacity: 1, y: 0 } : {}}
        transition={{ delay: 0.8, duration: 0.8 }}
      >
        <button className="pill ghost" data-magnetic type="button">
          Features <span className="arr">→</span>
        </button>
        <span className="caption">Unmatched Display</span>
      </motion.div>

      <div ref={hint} className="scroll-hint" aria-hidden="true">
        <span className="scroll-hint-line" />
        <span className="scroll-hint-text">SCROLL</span>
      </div>
    </section>
  );
}
