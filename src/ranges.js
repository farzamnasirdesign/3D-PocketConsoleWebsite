// ============================================================
// SCENE RANGES — the master scroll map. Retune everything here.
// p is global progress 0..1 across ~700vh of scroll.
// ============================================================
export const SCENE = {
  HERO:    [0.00, 0.15], // floating hero, giant wordmark
  DOCK:    [0.15, 0.45], // console docks, game-screen swaps
  BIG:     [0.45, 0.70], // white section, dual consoles
  EXPLODE: [0.70, 0.92], // teardown / reassembly
  FOOTER:  [0.92, 1.00], // standby + CTA
};

// Screen-swap sub-range inside DOCK (4 game frames)
export const SWAP = [0.21, 0.44];

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const range = (p, a, b) => clamp01((p - a) / (b - a));
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
// eased 0→1 across [a,b]
export const smooth = (p, a, b) => easeInOut(range(p, a, b));
// rises across [a,b], falls across [c,d]
export const win = (p, a, b, c, d) => smooth(p, a, b) * (1 - smooth(p, c, d));

// How "white" the stage is (BIG scene inversion)
export const whiteAmount = (p) => win(p, 0.45, 0.505, 0.665, 0.715);
