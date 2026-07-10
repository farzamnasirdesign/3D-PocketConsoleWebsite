# POCKET — Nostalgic Handheld Console Experience

A single continuous scroll narrative: one persistent 3D console morphs across five
scenes, driven 1:1 by scroll position. Dark cinematic gallery → museum white →
teardown → standby.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build && npm run preview
```

## Stack

- **React + Vite**, `three` via **React Three Fiber** + **Drei**
- **@react-three/postprocessing** — Bloom, Depth of Field, Vignette, Noise
- **Lenis** smooth scroll (lerp 0.09) + **GSAP ScrollTrigger** (scrub) → central progress store
- **Framer Motion** for DOM micro-interactions (nav pill morph, preloader, reveals)
- Custom GLSL screen shader: LCD grid + scanlines + glitch/RGB-shift frame swaps

## Scroll map (retune in `src/ranges.js`)

| p range     | Scene                                                          |
| ----------- | -------------------------------------------------------------- |
| 0.00 – 0.12 | HERO — floating console, giant wordmark                        |
| 0.12 – 0.36 | DOCK — console docks, game screens glitch-swap                 |
| 0.36 – 0.55 | DIVE — camera pushes INTO the screen; the last game becomes a  |
|             | 3D voxel world (built from the same pixel-art canvas) and the  |
|             | fly-through exits upward into the white room                   |
| 0.55 – 0.72 | BIG SCREEN — white inversion, dual consoles                    |
| 0.72 – 0.93 | EXPLODED — 7-layer teardown + reassembly + spin                |
| 0.93 – 1.00 | FOOTER — standby dim, CTA                                      |

## Architecture

```
src/
  ranges.js                  scene ranges + easing helpers (single source of truth)
  store.js                   global scroll-progress store (GSAP writes, all read)
  pixels.js                  original 160×144 pixel-art frames (canvas-generated)
  ScreenMaterial.js          LCD/glitch shader
  components/
    ScrollController.jsx     Lenis + ScrollTrigger master driver
    Scene.jsx                Canvas, lights, Lightformer env, post stack
    Rig.jsx                  all 3D choreography as f(p)
    Console.jsx              procedural layered console (midnight / bone)
    Chrome.jsx               stage bg, vitrine panels, giant wordmarks, grain
    Nav.jsx / Cursor.jsx / Preloader.jsx
    overlays/                per-scene DOM (Hero, Tribute, BigScreen, Exploded, Footer)
```

## Asset slots (drop-in upgrades)

The console is currently **procedural** so the site runs with zero binary assets.
To swap in authored models/textures:

| Slot                                   | Notes                                                        |
| -------------------------------------- | ------------------------------------------------------------ |
| `public/models/console_black.glb`      | DRACO-compressed; replace `<Console variant="midnight">`     |
| `public/models/console_white.glb`      | bone variant                                                 |
| `public/models/console_exploded.glb`   | or keep grouped layers named as in `Console.jsx` `LAYERS`    |
| `public/textures/screens/*.ktx2`       | game frames — feed `ScreenMaterial` uTexA/uTexB              |
| `public/img/hero_start.png / hero_end` | assembled bookends for the exploded scene                    |

Layer names expected for the exploded rig:
`back → battery → pcb → buttons → front → lcd → glass` (see `LAYERS` in `Console.jsx`).

## IP note

Original stylized hardware, generic **POCKET** brand, original pixel art drawn in
`pixels.js`. No trademarked products, logos, or third-party sprites.
