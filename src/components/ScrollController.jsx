// Lenis smooth scroll + GSAP ScrollTrigger master driver.
// ScrollTrigger writes global progress into the store; the 3D rig
// and every DOM overlay read from it. Scrubbing backwards reverses
// everything for free.
import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setProgress, prefersReducedMotion, store } from '../store.js';

gsap.registerPlugin(ScrollTrigger);

export default function ScrollController({ children }) {
  const spaceRef = useRef();

  useEffect(() => {
    const lenis = new Lenis({
      lerp: prefersReducedMotion ? 1 : 0.09, // heavy, weighted glide
      smoothWheel: !prefersReducedMotion,
      syncTouch: false,
    });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const st = ScrollTrigger.create({
      trigger: spaceRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => setProgress(self.progress),
    });
    setProgress(0);

    // hold scroll until preloader finishes
    if (!store.loaded) lenis.stop();
    const unlock = () => lenis.start();
    window.addEventListener('pocket:loaded', unlock);

    return () => {
      window.removeEventListener('pocket:loaded', unlock);
      st.kill();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  return (
    <>
      {children}
      {/* scroll runway — total length of the experience (~700vh) */}
      <div ref={spaceRef} className="scroll-space" aria-hidden="true" />
    </>
  );
}
