// Branded preloader — counter + fill line, then a mask-wipe reveal.
// Assets here are procedural, so progress is choreographed time
// (swap for real GLTF progress via drei useProgress when GLBs land).
import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { store } from '../store.js';

const LETTERS = 'POCKET'.split('');

export default function Preloader({ onDone }) {
  const [pct, setPct] = useState(0);
  const [gone, setGone] = useState(false);
  const doneRef = useRef(false);

  useEffect(() => {
    const t0 = performance.now();
    const DUR = 1700;
    let raf;
    const tick = (t) => {
      const x = Math.min(1, (t - t0) / DUR);
      const eased = 1 - Math.pow(1 - x, 3);
      setPct(Math.round(eased * 100));
      if (x < 1) raf = requestAnimationFrame(tick);
      else if (!doneRef.current) {
        doneRef.current = true;
        setTimeout(() => {
          setGone(true);
          store.loaded = true;
          window.dispatchEvent(new Event('pocket:loaded'));
          onDone?.();
        }, 350);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  return (
    <AnimatePresence>
      {!gone && (
        <motion.div
          className="preloader"
          role="status"
          aria-label="Loading POCKET"
          exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] } }}
        >
          <div className="pre-mark" aria-hidden="true">
            {LETTERS.map((l, i) => (
              <motion.span
                key={i}
                initial={{ y: '110%' }}
                animate={{ y: 0 }}
                transition={{ delay: 0.08 * i, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                {l}
              </motion.span>
            ))}
          </div>
          <div className="pre-line" aria-hidden="true">
            <span style={{ transform: `scaleX(${pct / 100})` }} />
          </div>
          <span className="pre-pct mono">{String(pct).padStart(3, '0')}%</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
