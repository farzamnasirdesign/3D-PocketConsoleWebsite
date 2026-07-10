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
    // Lenis is the single source of truth for progress; ScrollTrigger
    // stays synced for any pinned/scrubbed tweens added later.
    lenis.on('scroll', (e) => {
      ScrollTrigger.update();
      if (e.limit > 0) setProgress(Math.min(1, Math.max(0, e.scroll / e.limit)));
    });
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const st = ScrollTrigger.create({
      trigger: spaceRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
    });
    // honor a restored scroll position on load
    const max = document.documentElement.scrollHeight - window.innerHeight;
    setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);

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
