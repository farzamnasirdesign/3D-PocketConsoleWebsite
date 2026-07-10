// ============================================================
// Original 160x144 pixel-art game frames, generated on canvas.
// No third-party sprites — everything drawn from scratch here.
// Canvases/dataURLs feed the DOM poster cards; textures.js wraps
// the same canvases for the console screen (kept three-free here
// so the DOM bundle doesn't pull in three.js).
// ============================================================
const W = 160;
const H = 144;

function makeCanvas() {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  return c;
}

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// tiny deterministic rand
function srand(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// ---------- FRAME 1: "CLOUD RUNNER" original platformer ----------
function drawPlatformer(ctx) {
  // sky bands
  const skies = ['#8fd3ff', '#7cc6f7', '#69b9ef'];
  skies.forEach((c, i) => px(ctx, 0, i * 34, W, 34, c));
  px(ctx, 0, 102, W, 42, '#5fb0e8');
  // clouds
  const r = srand(7);
  for (let i = 0; i < 6; i++) {
    const cx = 10 + i * 26 + r() * 10, cy = 8 + r() * 40;
    px(ctx, cx, cy + 3, 22, 6, '#ffffff');
    px(ctx, cx + 4, cy, 14, 6, '#f2fbff');
  }
  // question blocks
  for (const bx of [56, 88]) {
    px(ctx, bx, 44, 14, 14, '#e8a33d');
    px(ctx, bx + 1, 45, 12, 12, '#f7c45e');
    px(ctx, bx + 6, 48, 3, 5, '#8a5a17');
    px(ctx, bx + 6, 54, 3, 2, '#8a5a17');
  }
  // ground terraces
  px(ctx, 0, 108, 96, 36, '#8a5a2b');   // dirt
  px(ctx, 0, 104, 96, 6, '#4caf50');    // grass lip
  px(ctx, 108, 122, 52, 22, '#8a5a2b');
  px(ctx, 108, 118, 52, 6, '#3d9c44');
  const r2 = srand(21);
  for (let i = 0; i < 26; i++) px(ctx, r2() * 90, 112 + r2() * 28, 3, 2, '#74471f');
  // bushes
  px(ctx, 118, 108, 30, 10, '#2e8b39');
  px(ctx, 124, 102, 18, 8, '#37a144');
  // hero: original little robot "PIP"
  const hx = 34, hy = 84;
  px(ctx, hx, hy, 12, 12, '#ff6b35');       // body
  px(ctx, hx + 2, hy - 8, 8, 8, '#ffd23f'); // head
  px(ctx, hx + 4, hy - 6, 2, 2, '#0a0a0b'); // eye
  px(ctx, hx + 8, hy - 6, 2, 2, '#0a0a0b');
  px(ctx, hx + 1, hy + 12, 4, 6, '#2b5bff'); // legs
  px(ctx, hx + 8, hy + 12, 4, 6, '#2b5bff');
  px(ctx, hx + 5, hy - 11, 2, 3, '#ff6b35'); // antenna
  // coins
  for (const [cx, cy] of [[60, 74], [78, 68], [96, 74]]) {
    px(ctx, cx, cy, 6, 8, '#ffd23f');
    px(ctx, cx + 2, cy + 2, 2, 4, '#e8a33d');
  }
}

// ---------- FRAME 2: "VOID PATROL" original space shooter ----------
function drawShooter(ctx) {
  px(ctx, 0, 0, W, H, '#05060f');
  const r = srand(99);
  for (let i = 0; i < 70; i++) {
    const b = r();
    px(ctx, r() * W, r() * H, b > 0.85 ? 2 : 1, b > 0.85 ? 2 : 1, b > 0.6 ? '#9db4ff' : '#3d4670');
  }
  // alien rows (original blob invaders)
  const colors = ['#ff4f8b', '#9b5bff', '#31d0aa'];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 6; col++) {
      const ax = 20 + col * 22, ay = 18 + row * 18;
      px(ctx, ax, ay, 12, 8, colors[row]);
      px(ctx, ax - 2, ay + 2, 2, 4, colors[row]);
      px(ctx, ax + 12, ay + 2, 2, 4, colors[row]);
      px(ctx, ax + 2, ay + 2, 2, 2, '#05060f');
      px(ctx, ax + 8, ay + 2, 2, 2, '#05060f');
    }
  }
  // player ship
  px(ctx, 74, 118, 12, 10, '#e8e8f0');
  px(ctx, 78, 112, 4, 6, '#e8e8f0');
  px(ctx, 70, 124, 4, 6, '#2b5bff');
  px(ctx, 86, 124, 4, 6, '#2b5bff');
  px(ctx, 79, 128, 2, 8, '#ffb52e'); // thruster
  // shots
  px(ctx, 79, 84, 2, 8, '#7cf9ff');
  px(ctx, 41, 60, 2, 8, '#7cf9ff');
  // HUD
  px(ctx, 6, 6, 30, 4, '#1c2242');
  px(ctx, 6, 6, 22, 4, '#31d0aa');
}

// ---------- FRAME 3: "SUNSET GP" original racer ----------
function drawRacer(ctx) {
  // dusk gradient bands
  const dusk = ['#2b1a4e', '#54246b', '#8f2d6b', '#d84f5f', '#ff8f4c'];
  dusk.forEach((c, i) => px(ctx, 0, i * 12, W, 12, c));
  // sun
  px(ctx, 68, 30, 24, 24, '#ffd23f');
  px(ctx, 64, 40, 32, 3, '#ff8f4c');
  px(ctx, 64, 48, 32, 3, '#ff8f4c');
  // ground
  px(ctx, 0, 60, W, 84, '#1a1233');
  // road: perspective trapezoid drawn in scanlines
  for (let y = 60; y < H; y++) {
    const t = (y - 60) / 84;
    const half = 8 + t * 66;
    px(ctx, 80 - half, y, half * 2, 1, '#3a3a4a');
    // center dashes
    if (Math.floor(y / 6) % 2 === 0) px(ctx, 79, y, 2 + t * 3, 1, '#e8e8f0');
    // edge stripes
    const stripe = Math.floor(y / 5) % 2 === 0 ? '#ff4f5e' : '#e8e8f0';
    px(ctx, 80 - half - 3, y, 3, 1, stripe);
    px(ctx, 80 + half, y, 3, 1, stripe);
  }
  // player car
  px(ctx, 66, 116, 28, 14, '#ff2e4d');
  px(ctx, 70, 110, 20, 8, '#d0102e');
  px(ctx, 74, 111, 12, 4, '#7cf9ff'); // canopy
  px(ctx, 62, 124, 6, 8, '#0a0a0b');  // wheels
  px(ctx, 92, 124, 6, 8, '#0a0a0b');
  // rival ahead
  px(ctx, 88, 84, 14, 8, '#2b5bff');
  px(ctx, 90, 80, 10, 5, '#1d3fb0');
}

// ---------- FRAME 4: "QUADRA" original falling-block puzzle ----------
function drawPuzzle(ctx) {
  px(ctx, 0, 0, W, H, '#0d1024');
  // well
  px(ctx, 44, 8, 72, 128, '#060814');
  px(ctx, 42, 8, 2, 128, '#2b3160');
  px(ctx, 116, 8, 2, 128, '#2b3160');
  px(ctx, 42, 136, 76, 2, '#2b3160');
  const cell = 8;
  const colors = { c: '#31d0aa', m: '#ff4f8b', y: '#ffd23f', b: '#2b5bff', p: '#9b5bff', o: '#ff8f4c' };
  const stack = [
    'ccbb..mmo',
    'cybbppmoo',
    'yybpppmmo',
    'ybbyoccpp',
  ];
  stack.forEach((row, ry) => {
    [...row].forEach((ch, cx) => {
      if (ch === '.') return;
      const x = 44 + cx * cell, y = 136 - (stack.length - ry) * cell;
      px(ctx, x, y, cell, cell, colors[ch]);
      px(ctx, x + 1, y + 1, cell - 2, 2, 'rgba(255,255,255,0.35)');
    });
  });
  // falling piece (S-shape)
  for (const [dx, dy] of [[0, 0], [1, 0], [1, 1], [2, 1]]) {
    const x = 68 + dx * cell, y = 32 + dy * cell;
    px(ctx, x, y, cell, cell, colors.y);
    px(ctx, x + 1, y + 1, cell - 2, 2, 'rgba(255,255,255,0.35)');
  }
  // next-piece box
  px(ctx, 126, 16, 28, 26, '#151a38');
  px(ctx, 132, 24, cell, cell, colors.m);
  px(ctx, 140, 24, cell, cell, colors.m);
  px(ctx, 132, 32, cell, cell, colors.m);
  // score bars
  px(ctx, 8, 16, 26, 4, '#2b3160');
  px(ctx, 8, 16, 18, 4, '#31d0aa');
  px(ctx, 8, 26, 26, 4, '#2b3160');
  px(ctx, 8, 26, 10, 4, '#ffd23f');
}

// ---------- LIVE FRAME: audio visualizer (hero / standby) ----------
export function drawVisualizer(ctx, t) {
  px(ctx, 0, 0, W, H, '#04050c');
  // dotted baseline grid
  for (let y = 12; y < H; y += 16)
    for (let x = 6; x < W; x += 12) px(ctx, x, y, 1, 1, '#1a2145');
  // EQ bars
  const n = 16;
  for (let i = 0; i < n; i++) {
    const f = Math.abs(Math.sin(t * 1.7 + i * 0.9)) * 0.6 + Math.abs(Math.sin(t * 3.1 + i * 2.3)) * 0.4;
    const h = 8 + f * 62;
    const x = 8 + i * 9.4;
    px(ctx, x, 118 - h, 6, h, i % 4 === 0 ? '#7cf9ff' : '#2b5bff');
    px(ctx, x, 118 - h, 6, 2, '#dbe4ff'); // peak cap
  }
  px(ctx, 0, 120, W, 1, '#2b3160');
  // waveform line
  ctx.fillStyle = '#7cf9ff';
  for (let x = 0; x < W; x += 2) {
    const y = 130 + Math.sin(x * 0.12 + t * 4) * 5 * Math.sin(x * 0.02 + t);
    ctx.fillRect(x, Math.round(y), 2, 2);
  }
}

// ---------- DIVE LEVEL: a long CLOUD RUNNER strip, drawn as pixels
// then read back into voxel data for the 3D fly-through ----------
const LVL = {
  grass: '#4caf50', dirt: '#8a5a2b', block: '#f7c45e', brick: '#c96f2f',
  cloud: '#ffffff', hill: '#2e8b39', coin: '#ffd23f',
};

export function buildDiveLevel() {
  const W = 240, H = 44;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  const gaps = [[58, 64], [118, 126], [176, 182]];
  const onGround = (x) => !gaps.some(([a, b]) => x >= a && x < b);
  // baseline ground
  for (let x = 0; x < W; x++) {
    if (!onGround(x)) continue;
    px(ctx, x, 37, 1, 1, LVL.grass);
    px(ctx, x, 38, 1, 3, LVL.dirt);
  }
  // rolling background hills
  for (const [hx, hw] of [[8, 26], [76, 30], [146, 24], [204, 30]]) {
    for (let i = 0; i < hw; i++) {
      const h = Math.round(Math.sin((i / hw) * Math.PI) * 5);
      if (h > 0) px(ctx, hx + i, 37 - h, 1, h, LVL.hill);
    }
  }
  // floating terraces
  const terrace = (a, b, row) => {
    for (let x = a; x < b; x++) { px(ctx, x, row, 1, 1, LVL.grass); px(ctx, x, row + 1, 1, 2, LVL.dirt); }
  };
  terrace(68, 92, 31);
  terrace(148, 170, 27);
  // brick staircase near the end
  for (let s = 0; s < 6; s++) px(ctx, 206 + s * 3, 37 - (s + 1) * 2, 3, (s + 1) * 2, LVL.brick);
  // question blocks (2x2 so they read chunky in 3D)
  for (const [bx, by] of [[30, 29], [36, 29], [58, 25], [86, 27], [104, 29], [110, 26], [133, 29], [142, 26], [156, 24], [170, 25], [188, 28], [204, 26]]) {
    px(ctx, bx, by, 2, 2, LVL.block);
  }
  // coin arcs
  for (const [cx, cy] of [[48, 28], [52, 26], [56, 26], [60, 28], [76, 24], [80, 22], [84, 24], [96, 25], [100, 23], [122, 27], [126, 25], [130, 27], [146, 22], [150, 20], [163, 22], [176, 26], [180, 24], [196, 27], [200, 25], [210, 22], [214, 20], [222, 24], [226, 22]]) {
    px(ctx, cx, cy, 1, 1, LVL.coin);
  }
  // clouds
  for (const [cx, cy, cw] of [[14, 17, 10], [52, 14, 14], [98, 18, 12], [140, 15, 16], [190, 17, 12], [225, 14, 10]]) {
    px(ctx, cx, cy, cw, 3, LVL.cloud);
    px(ctx, cx + 2, cy - 2, cw - 4, 2, LVL.cloud);
  }

  // read pixels back → voxel lists
  const data = ctx.getImageData(0, 0, W, H).data;
  const hex = (r, g, b) => '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('');
  const solids = [], coins = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (data[i + 3] < 10) continue;
      const col = hex(data[i], data[i + 1], data[i + 2]);
      const wy = H - 1 - y; // flip: canvas y-down → world y-up
      if (col === LVL.coin) coins.push({ x, y: wy });
      else if (col === LVL.cloud) solids.push({ x, y: wy, c: '#dbe9f2', z: -3.4, s: 1.4 });
      else if (col === LVL.hill) solids.push({ x, y: wy, c: '#3f7f56', z: -2.6, s: 1 });
      else solids.push({ x, y: wy, c: col, z: 0, s: 1 });
    }
  }
  return { solids, coins, W, H, charCol: 46 };
}

function buildStatic(drawFn) {
  const c = makeCanvas();
  drawFn(c.getContext('2d'));
  return { canvas: c, url: c.toDataURL() };
}

let cache = null;
export function getGameFrames() {
  if (cache) return cache;
  // animated visualizer
  const vc = makeCanvas();
  const vctx = vc.getContext('2d');
  drawVisualizer(vctx, 0);

  // order matters: the library ends on CLOUD RUNNER because the DIVE
  // scene falls into that game's world
  cache = {
    visualizer: { canvas: vc, ctx: vctx },
    games: [
      buildStatic(drawShooter),
      buildStatic(drawRacer),
      buildStatic(drawPuzzle),
      buildStatic(drawPlatformer),
    ],
    meta: [
      { title: 'VOID PATROL', tag: 'SHOOTER · 1991' },
      { title: 'SUNSET GP', tag: 'RACING · 1992' },
      { title: 'QUADRA', tag: 'PUZZLE · 1990' },
      { title: 'CLOUD RUNNER', tag: 'PLATFORM · 1989' },
    ],
  };
  return cache;
}
