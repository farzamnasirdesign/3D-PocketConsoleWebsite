// Central scroll-progress store. GSAP/ScrollTrigger writes, R3F + DOM overlays read.
const listeners = new Set();

export const store = {
  p: 0,          // raw global scroll progress 0..1 (Lenis-smoothed)
  sp: 0,         // scrub-smoothed progress (written by Rig each frame)
  loaded: false, // preloader finished
};

export function setProgress(v) {
  store.p = v;
  for (const fn of listeners) fn(v);
}

export function onProgress(fn) {
  listeners.add(fn);
  fn(store.p);
  return () => listeners.delete(fn);
}

export const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isCoarse =
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 820);
