// ============================================================
// DIVE scene — the CLOUD RUNNER level as a 3D voxel world.
// Built at runtime from the same pixel-art canvas technique that
// textures the console screen: every drawn pixel becomes one
// instanced cube. The camera stays put; the WORLD flies past
// (position/rotation are functions of scroll progress).
// ============================================================
import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { buildDiveLevel } from '../pixels.js';
import { store, prefersReducedMotion } from '../store.js';
import { smooth, win } from '../ranges.js';

const V = 0.18; // voxel size (world units per level pixel)
const M4 = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const P3 = new THREE.Vector3();
const S3 = new THREE.Vector3();

export default function DiveWorld() {
  const world = useRef();
  const voxels = useRef();
  const coinMesh = useRef();
  const charRef = useRef();
  const sun = useRef();
  const level = useMemo(() => buildDiveLevel(), []);

  // NOTE: no scene.fog here — FogExp2 hard-crashed the GPU process on
  // this stack (fog + instancing + composer). Depth haze isn't needed;
  // the DOM sky backdrop carries the atmosphere.

  // bake voxel instance matrices + colors once
  useEffect(() => {
    const mesh = voxels.current;
    if (!mesh) return;
    const col = new THREE.Color();
    level.solids.forEach((s, i) => {
      P3.set(s.x * V, s.y * V, s.z * V * 4);
      S3.setScalar(s.s);
      M4.compose(P3, Q, S3);
      mesh.setMatrixAt(i, M4);
      mesh.setColorAt(i, col.set(s.c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [level]);

  useFrame((state) => {
    const p = store.sp; // Rig smooths raw progress and shares it
    const t = state.clock.elapsedTime;
    const g = world.current;
    if (!g) return;

    const show = p > 0.385 && p < 0.585;
    g.visible = show;
    if (!show) return;

    // ---- world motion (camera is fixed; the level flies past) ----
    const tr = smooth(p, 0.41, 0.53);            // main run through the level
    const enter = 1 - smooth(p, 0.40, 0.45);     // descend in from the sky
    const exit = smooth(p, 0.525, 0.565);        // rise out through the clouds
    g.position.x = 1.5 - 39 * tr;
    g.position.y = -3.0 + enter * 6 - exit * 8;
    g.position.z = -5.5;
    g.rotation.z = Math.sin(tr * Math.PI * 3) * 0.025;
    g.rotation.y = -0.05 + Math.sin(tr * Math.PI * 2) * 0.04;
    if (!prefersReducedMotion) g.position.y += Math.sin(t * 1.6) * 0.015;

    // spinning coins
    if (coinMesh.current) {
      level.coins.forEach((c, i) => {
        P3.set(c.x * V, c.y * V, 0);
        // standing disc spinning around the vertical axis, like a coin
        Q.setFromEuler(new THREE.Euler(Math.PI / 2, t * 2.4 + i * 0.7, 0, 'YXZ'));
        S3.setScalar(1);
        M4.compose(P3, Q, S3);
        coinMesh.current.setMatrixAt(i, M4);
      });
      coinMesh.current.instanceMatrix.needsUpdate = true;
      Q.identity();
    }

    // PIP the runner — bobs in place as the world scrolls under him
    if (charRef.current) {
      charRef.current.position.y = (7 + Math.abs(Math.sin(t * 4.2)) * 1.4) * V;
      charRef.current.rotation.z = -0.08;
    }

    // daylight fades in with the dive
    if (sun.current) sun.current.intensity = 2.4 * win(p, 0.39, 0.43, 0.53, 0.58);
  });

  const charX = level.charCol * V;

  return (
    <group ref={world} visible={false}>
      {/* daylight for the voxel world only */}
      <directionalLight ref={sun} position={[6, 14, 8]} intensity={0} color="#fff6e0" />
      <ambientLight intensity={0.55} color="#dceeff" />

      {/* terrain / blocks / clouds — one instanced draw call */}
      <instancedMesh ref={voxels} args={[undefined, undefined, level.solids.length]} frustumCulled={false}>
        <boxGeometry args={[V, V, V]} />
        <meshStandardMaterial roughness={0.82} metalness={0} envMapIntensity={0.45} />
      </instancedMesh>

      {/* coins — instanced, spun per-frame */}
      <instancedMesh ref={coinMesh} args={[undefined, undefined, level.coins.length]} frustumCulled={false}>
        <cylinderGeometry args={[V * 0.55, V * 0.55, V * 0.22, 12]} />
        <meshStandardMaterial color="#ffd23f" roughness={0.3} metalness={0.3} emissive="#b58900" emissiveIntensity={1.1} />
      </instancedMesh>

      {/* PIP — the little robot from the cartridge art, mid-run */}
      <group ref={charRef} position={[charX, 7 * V, 0]}>
        <mesh position={[0, 0.5 * V, 0]}><boxGeometry args={[V * 2.2, V * 2.2, V * 1.6]} /><meshStandardMaterial color="#ff6b35" roughness={0.6} /></mesh>
        <mesh position={[0, 2.2 * V, 0]}><boxGeometry args={[V * 1.6, V * 1.6, V * 1.4]} /><meshStandardMaterial color="#ffd23f" roughness={0.6} /></mesh>
        <mesh position={[V * 0.35, 2.3 * V, V * 0.75]}><boxGeometry args={[V * 0.4, V * 0.4, V * 0.1]} /><meshStandardMaterial color="#0a0a0b" /></mesh>
        <mesh position={[-V * 0.35, 2.3 * V, V * 0.75]}><boxGeometry args={[V * 0.4, V * 0.4, V * 0.1]} /><meshStandardMaterial color="#0a0a0b" /></mesh>
        <mesh position={[V * 0.55, -1 * V, 0]}><boxGeometry args={[V * 0.7, V * 1.2, V * 0.7]} /><meshStandardMaterial color="#2b5bff" roughness={0.6} /></mesh>
        <mesh position={[-V * 0.55, -1.3 * V, 0]}><boxGeometry args={[V * 0.7, V * 1.2, V * 0.7]} /><meshStandardMaterial color="#2b5bff" roughness={0.6} /></mesh>
        <mesh position={[0, 3.3 * V, 0]}><boxGeometry args={[V * 0.25, V * 0.7, V * 0.25]} /><meshStandardMaterial color="#ff6b35" /></mesh>
      </group>
    </group>
  );
}
