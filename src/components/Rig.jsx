// ============================================================
// Rig — drives every 3D property from global scroll progress p.
// One persistent console morphs across all five scenes; a bone
// variant + back-panel tile join for the BIG scene.
// Scene ranges live in src/ranges.js.
// ============================================================
import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import Console, { LAYERS } from './Console.jsx';
import { createScreenMaterial } from '../ScreenMaterial.js';
import { drawVisualizer } from '../pixels.js';
import { getGameTextures } from '../textures.js';
import { store, prefersReducedMotion } from '../store.js';
import { SWAP, lerp, range, smooth, win, easeOut, whiteAmount } from '../ranges.js';

const V = new THREE.Vector3();
const ROT = new THREE.Vector3();
const REST_POS = new THREE.Vector3(0.48, -0.15, 0.3);
const REST_ROT = new THREE.Vector3(0.16, -0.3, 0);

function mix3(out, a, b, t) {
  out.set(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
  return out;
}

export default function Rig() {
  const main = useRef();
  const bone = useRef();
  const backTile = useRef();
  const shadow = useRef();
  const teardownLight = useRef();
  const layers = useRef({});
  const boneLayers = useRef({});
  const tileLayers = useRef({});
  const sp = useRef(0); // scrub-smoothed progress
  const pointer = useThree((s) => s.pointer);
  const viewport = useThree((s) => s.viewport);

  const frames = useMemo(() => getGameTextures(), []);
  const mainMat = useMemo(
    () => createScreenMaterial(frames.visualizer.texture, frames.games[0].texture),
    [frames]
  );
  const boneMat = useMemo(
    () => createScreenMaterial(frames.visualizer.texture, frames.games[3].texture),
    [frames]
  );

  useEffect(() => () => { mainMat.dispose(); boneMat.dispose(); }, [mainMat, boneMat]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    // scrub:1 feel — smooth the raw progress toward target
    const target = store.p;
    sp.current += (target - sp.current) * Math.min(1, dt * (prefersReducedMotion ? 20 : 6));
    const p = sp.current;

    // ---- animated visualizer texture (hero + bone console) ----
    if (p < 0.24 || (p > 0.42 && p < 0.75) || p > 0.9) {
      drawVisualizer(frames.visualizer.ctx, t);
      frames.visualizer.texture.needsUpdate = true;
    }

    const g = main.current;
    if (!g) return;

    // ============ MAIN CONSOLE POSITION / ROTATION / SCALE ============
    // Scene keyframes: [pos], [rot], scale
    const HERO = { pos: [0, 0.06, 0], rot: [0.24, -0.42, 0.02], s: 1 };
    const DOCK = { pos: [0, -0.46, 1.02], rot: [0.05, 0, 0], s: 1.18 };
    const BIGK = { pos: [-0.6, -0.22, 0.25], rot: [0.1, 0.35, 0], s: 0.92 };
    const EXPL = { pos: [0.05, -0.02, 0.05], rot: [0.5, 0.48, 0.02], s: 0.7 };
    const REST = { pos: [0.48, -0.15, 0.3], rot: [0.16, -0.3, 0], s: 1.02 };

    const d1 = smooth(p, 0.15, 0.27);   // hero → dock
    const d2 = smooth(p, 0.45, 0.56);   // dock → big
    const d3 = smooth(p, 0.70, 0.775);  // big → explode hero angle
    const d4 = smooth(p, 0.90, 0.965);  // explode → rest

    const pos = V;
    const rot = ROT;
    let s;
    if (p < 0.45) {
      mix3(pos, HERO.pos, DOCK.pos, d1);
      mix3(rot, HERO.rot, DOCK.rot, d1);
      s = lerp(HERO.s, DOCK.s, d1);
    } else if (p < 0.70) {
      mix3(pos, DOCK.pos, BIGK.pos, d2);
      mix3(rot, DOCK.rot, BIGK.rot, d2);
      s = lerp(DOCK.s, BIGK.s, d2);
      // slow show-off rotation while floating in the white room
      rot.y += Math.sin(t * 0.35) * 0.16 * win(p, 0.5, 0.56, 0.66, 0.72);
    } else {
      mix3(pos, BIGK.pos, EXPL.pos, d3);
      pos.lerp(REST_POS, d4);
      mix3(rot, BIGK.rot, EXPL.rot, d3);
      rot.lerp(REST_ROT, d4);
      s = lerp(lerp(BIGK.s, EXPL.s, d3), REST.s, d4);
      // full slow spin after reassembly (settles by footer)
      rot.y += smooth(p, 0.885, 0.95) * Math.PI * 2;
    }

    // idle float — fades while docked, off for reduced motion
    if (!prefersReducedMotion) {
      const idle = 1 - win(p, 0.13, 0.2, 0.44, 0.5) * 0.85;
      pos.y += Math.sin(t * 1.15) * 0.022 * idle;
      rot.z += Math.sin(t * 0.7) * 0.012 * idle;
      rot.x += Math.sin(t * 0.9 + 1.3) * 0.01 * idle;
      // pointer parallax (hero + footer only)
      const par = (1 - smooth(p, 0.12, 0.18)) + smooth(p, 0.93, 0.97);
      rot.y += pointer.x * 0.07 * par;
      rot.x += -pointer.y * 0.05 * par;
    }

    // fit narrow viewports — the console must never wall-to-wall the frame
    const fit = viewport.aspect < 0.8 ? 0.74 : viewport.aspect < 1.35 ? 0.85 : 1;
    g.position.copy(pos);
    g.rotation.set(rot.x, rot.y, rot.z);
    g.scale.setScalar(s * fit);

    // ============ SCREEN TEXTURE SWAPS (DOCK scene) ============
    const u = mainMat.uniforms;
    u.uTime.value = t;
    if (p < SWAP[0]) {
      // visualizer → first game as the console docks
      u.uTexA.value = frames.visualizer.texture;
      u.uTexB.value = frames.games[0].texture;
      u.uMix.value = smooth(p, 0.17, 0.205);
    } else {
      const f = range(p, SWAP[0], SWAP[1]) * 3; // 4 frames → 3 transitions
      const i = Math.min(2, Math.floor(f));
      const frac = f - i;
      u.uTexA.value = frames.games[i].texture;
      u.uTexB.value = frames.games[Math.min(3, i + 1)].texture;
      // long, gentle swap window — each game holds, then eases into the next
      u.uMix.value = THREE.MathUtils.smoothstep(frac, 0.5, 0.94);
    }
    // dim to standby at the footer
    u.uBrightness.value = 1 - smooth(p, 0.93, 0.985) * 0.9;

    // ============ EXPLODE / REASSEMBLE ============
    const e = smooth(p, 0.745, 0.83) * (1 - smooth(p, 0.852, 0.9));
    const L = layers.current;
    LAYERS.forEach(([name, off, , , , lat], i) => {
      const layer = L[name];
      if (!layer) return;
      // staggered per-layer ease with a tiny overshoot on reassembly
      const le = easeOut(range(e, i * 0.045, 0.72 + i * 0.04));
      const over = Math.sin(le * Math.PI) * 0.035;
      layer.position.z = off * (le + over) * 1.5;
      layer.position.x = lat[0] * le;
      layer.position.y = lat[1] * le;
      layer.rotation.z = (i % 2 ? 0.03 : -0.03) * le;
      layer.rotation.x = -0.05 * le * Math.sign(off);
      if (L.labelEls && L.labelEls[i]) {
        L.labelEls[i].style.opacity = range(e, 0.55, 0.85);
      }
    });

    // ============ BONE CONSOLE (BIG scene) ============
    if (bone.current) {
      const rise = smooth(p, 0.47, 0.585);
      const exit = smooth(p, 0.69, 0.76);
      const by = lerp(-2.6, -0.22, rise) - exit * 2.8;
      bone.current.visible = rise > 0.001 && exit < 0.999;
      bone.current.position.set(0.62 * (fit < 1 ? 0.8 : 1), by + Math.sin(t * 1.05 + 2) * 0.02, 0.25);
      bone.current.rotation.set(0.1, -0.35 - Math.sin(t * 0.35) * 0.16 * (rise - exit), -0.02);
      bone.current.scale.setScalar(0.92 * fit);
      boneMat.uniforms.uTime.value = t;
      boneMat.uniforms.uMix.value = 0;
    }

    // ---- small back-panel preview tile ----
    if (backTile.current) {
      const show = win(p, 0.5, 0.56, 0.66, 0.71);
      backTile.current.visible = show > 0.001;
      backTile.current.position.set(1.42, -0.55 + (1 - show) * 0.35, 0.1);
      backTile.current.rotation.set(0.05, Math.PI + 0.35, 0);
      backTile.current.scale.setScalar(0.34 * (0.6 + show * 0.4));
    }

    // extra fill so the separated layers stay readable against the dark stage
    if (teardownLight.current) {
      teardownLight.current.intensity = 11 * win(p, 0.72, 0.78, 0.885, 0.93);
    }

    // contact shadow strength follows how "grounded" the console is
    if (shadow.current) {
      shadow.current.visible = whiteAmount(p) < 0.5;
    }
  });

  return (
    <>
      <group ref={main}>
        <Console variant="midnight" screenMaterial={mainMat} layersRef={layers} annotated />
      </group>
      <group ref={bone} visible={false}>
        <Console variant="bone" screenMaterial={boneMat} layersRef={boneLayers} />
      </group>
      <group ref={backTile} visible={false}>
        <Console variant="bone" screenMaterial={boneMat} layersRef={tileLayers} />
      </group>
      <pointLight ref={teardownLight} position={[1.6, 1.2, 2.6]} intensity={0} color="#dfe6ff" distance={8} />
      <ContactShadows ref={shadow} position={[0, -1.15, 0]} opacity={0.5} scale={6} blur={2.6} far={2.2} color="#000000" frames={60} />
    </>
  );
}
