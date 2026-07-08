// ============================================================
// POCKET — original, stylized handheld (Game Boy–proportioned,
// generically branded). Authored in named layers along Z so the
// EXPLODE scene can pull it apart:
//   back-shell → battery → PCB → buttons → front-shell → LCD → glass
// ============================================================
import { forwardRef, useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBox, Html } from '@react-three/drei';

const VARIANTS = {
  midnight: { body: '#1d2027', body2: '#171a20', btn: '#2b2f3a', dpad: '#262a34' },
  bone: { body: '#e5e0d4', body2: '#dcd6c8', btn: '#d3ccbc', dpad: '#cac3b2' },
};

// [name, explodeOffsetZ, labelText, labelSide]
export const LAYERS = [
  ['back', -1.05, 'Rear shell & chassis', -1],
  ['battery', -0.55, '2,400 mAh battery', 1],
  ['pcb', -0.14, 'FPGA mainboard', -1],
  ['buttons', 0.30, 'Button membranes', 1],
  ['front', 0.62, 'Front outer shell', -1],
  ['lcd', 0.95, '3.5″ high-res LCD', 1],
  ['glass', 1.28, 'Tempered top glass', -1],
];

function useBezelTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 344; c.height = 300;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0b0c10';
    ctx.fillRect(0, 0, 344, 300);
    ctx.fillStyle = 'rgba(244,244,245,0.5)';
    ctx.font = '600 13px Inter, sans-serif';
    ctx.letterSpacing = '4px';
    ctx.fillText('POCKET', 22, 282);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

const Console = forwardRef(function Console(
  { variant = 'midnight', screenMaterial, layersRef, annotated = false },
  ref
) {
  const v = VARIANTS[variant];
  const bezelTex = useBezelTexture();

  const mats = useMemo(() => ({
    body: new THREE.MeshStandardMaterial({ color: v.body, roughness: 0.58, metalness: 0.04, envMapIntensity: 0.9 }),
    body2: new THREE.MeshStandardMaterial({ color: v.body2, roughness: 0.62, metalness: 0.04, envMapIntensity: 0.8 }),
    btn: new THREE.MeshStandardMaterial({ color: v.btn, roughness: 0.42, metalness: 0.06, envMapIntensity: 1.1 }),
    dpad: new THREE.MeshStandardMaterial({ color: v.dpad, roughness: 0.35, metalness: 0.12, envMapIntensity: 1.3 }),
    green: new THREE.MeshStandardMaterial({ color: '#84b394', roughness: 0.5 }),
    dark: new THREE.MeshStandardMaterial({ color: '#0a0a0b', roughness: 0.6 }),
    silver: new THREE.MeshStandardMaterial({ color: '#b6bac2', roughness: 0.35, metalness: 0.75 }),
    pcbMat: new THREE.MeshStandardMaterial({ color: '#0f2018', roughness: 0.5, metalness: 0.2 }),
    chip: new THREE.MeshStandardMaterial({ color: '#141417', roughness: 0.3, metalness: 0.4 }),
    gold: new THREE.MeshStandardMaterial({ color: '#c9a227', roughness: 0.35, metalness: 0.9 }),
    bezel: new THREE.MeshStandardMaterial({ map: bezelTex, roughness: 0.32, metalness: 0.05 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: '#aeb6c4', transparent: true, opacity: 0.16, roughness: 0.06,
      metalness: 0, envMapIntensity: 2.2, clearcoat: 1, clearcoatRoughness: 0.1,
      depthWrite: false,
    }),
  }), [v, bezelTex]);

  const setLayer = (name) => (el) => {
    if (layersRef && el) layersRef.current[name] = el;
  };
  const setLabel = (i) => (el) => {
    if (layersRef && el) {
      layersRef.current.labelEls = layersRef.current.labelEls || [];
      layersRef.current.labelEls[i] = el;
    }
  };

  const faceBtnOffsets = [[0, 0.095], [0.095, 0], [-0.095, 0], [0, -0.095]];

  return (
    <group ref={ref} dispose={null}>
      {/* ---- back shell ---- */}
      <group ref={setLayer('back')}>
        <RoundedBox args={[1, 1.55, 0.075]} radius={0.055} smoothness={5} position={[0, 0, -0.0475]} material={mats.body2} castShadow />
        {/* bottom ports: USB-C x2 + jack */}
        <mesh position={[-0.1, -0.762, -0.03]} material={mats.dark}><boxGeometry args={[0.1, 0.06, 0.035]} /></mesh>
        <mesh position={[0.1, -0.762, -0.03]} material={mats.dark}><boxGeometry args={[0.1, 0.06, 0.035]} /></mesh>
        <mesh position={[0.33, -0.762, -0.03]} rotation={[Math.PI / 2, 0, 0]} material={mats.dark}><cylinderGeometry args={[0.022, 0.022, 0.06, 12]} /></mesh>
        {annotated && (
          <Html position={[-0.78, -0.1, -0.05]} center wrapperClass="layer-label-wrap">
            <div className="layer-label side-l" ref={setLabel(0)}><span>{LAYERS[0][2]}</span></div>
          </Html>
        )}
      </group>

      {/* ---- battery ---- */}
      <group ref={setLayer('battery')}>
        <RoundedBox args={[0.52, 0.42, 0.03]} radius={0.012} smoothness={3} position={[0, -0.3, -0.002]} material={mats.silver} />
        <mesh position={[0.2, -0.07, -0.002]} material={mats.gold}><boxGeometry args={[0.07, 0.045, 0.028]} /></mesh>
        {annotated && (
          <Html position={[0.78, -0.3, 0]} center wrapperClass="layer-label-wrap">
            <div className="layer-label side-r" ref={setLabel(1)}><span>{LAYERS[1][2]}</span></div>
          </Html>
        )}
      </group>

      {/* ---- PCB / mainboard ---- */}
      <group ref={setLayer('pcb')}>
        <RoundedBox args={[0.84, 1.32, 0.022]} radius={0.02} smoothness={3} position={[0, 0, 0.012]} material={mats.pcbMat} />
        <mesh position={[0, 0.28, 0.03]} material={mats.chip}><boxGeometry args={[0.24, 0.24, 0.015]} /></mesh>
        <mesh position={[-0.24, -0.05, 0.03]} material={mats.chip}><boxGeometry args={[0.13, 0.1, 0.012]} /></mesh>
        <mesh position={[0.22, -0.1, 0.03]} material={mats.chip}><boxGeometry args={[0.1, 0.16, 0.012]} /></mesh>
        <mesh position={[0, -0.52, 0.03]} material={mats.gold}><boxGeometry args={[0.5, 0.05, 0.014]} /></mesh>
        <mesh position={[0, 0.28, 0.039]} material={mats.gold}><boxGeometry args={[0.26, 0.015, 0.004]} /></mesh>
        {annotated && (
          <Html position={[-0.78, 0.28, 0.03]} center wrapperClass="layer-label-wrap">
            <div className="layer-label side-l" ref={setLabel(2)}><span>{LAYERS[2][2]}</span></div>
          </Html>
        )}
      </group>

      {/* ---- buttons / d-pad ---- */}
      <group ref={setLayer('buttons')}>
        {/* d-pad */}
        <group position={[-0.25, -0.3, 0.098]}>
          <RoundedBox args={[0.24, 0.075, 0.05]} radius={0.014} smoothness={3} material={mats.dpad} castShadow />
          <RoundedBox args={[0.075, 0.24, 0.05]} radius={0.014} smoothness={3} material={mats.dpad} castShadow />
        </group>
        {/* face buttons */}
        {faceBtnOffsets.map(([dx, dy], i) => (
          <mesh key={i} position={[0.26 + dx, -0.28 + dy, 0.098]} rotation={[Math.PI / 2, 0, 0]} material={mats.btn} castShadow>
            <cylinderGeometry args={[0.048, 0.052, 0.052, 24]} />
          </mesh>
        ))}
        {/* system pills */}
        {[[0.06, -0.64], [0.19, -0.665], [0.32, -0.64]].map(([x, y], i) => (
          <mesh key={`p${i}`} position={[x, y, 0.088]} rotation={[Math.PI / 2, 0, 0]} material={mats.btn}>
            <cylinderGeometry args={[0.026, 0.028, 0.03, 18]} />
          </mesh>
        ))}
        {annotated && (
          <Html position={[0.82, -0.28, 0.1]} center wrapperClass="layer-label-wrap">
            <div className="layer-label side-r" ref={setLabel(3)}><span>{LAYERS[3][2]}</span></div>
          </Html>
        )}
      </group>

      {/* ---- front shell ---- */}
      <group ref={setLayer('front')}>
        <RoundedBox args={[1, 1.55, 0.075]} radius={0.055} smoothness={5} position={[0, 0, 0.0425]} material={mats.body} castShadow />
        {/* power slider + green cart-lock on left edge */}
        <mesh position={[-0.502, 0.44, 0.03]} material={mats.dark}><boxGeometry args={[0.022, 0.12, 0.035]} /></mesh>
        <mesh position={[-0.502, 0.26, 0.03]} material={mats.green}><boxGeometry args={[0.022, 0.07, 0.03]} /></mesh>
        {annotated && (
          <Html position={[-0.8, -0.45, 0.08]} center wrapperClass="layer-label-wrap">
            <div className="layer-label side-l" ref={setLabel(4)}><span>{LAYERS[4][2]}</span></div>
          </Html>
        )}
      </group>

      {/* ---- LCD assembly (bezel + live panel) ---- */}
      <group ref={setLayer('lcd')}>
        <RoundedBox args={[0.86, 0.75, 0.014]} radius={0.02} smoothness={3} position={[0, 0.345, 0.086]} material={mats.bezel} />
        <mesh position={[0, 0.365, 0.0945]} material={screenMaterial}>
          <planeGeometry args={[0.66, 0.56]} />
        </mesh>
        {annotated && (
          <Html position={[0.8, 0.5, 0.09]} center wrapperClass="layer-label-wrap">
            <div className="layer-label side-r" ref={setLabel(5)}><span>{LAYERS[5][2]}</span></div>
          </Html>
        )}
      </group>

      {/* ---- top glass ---- */}
      <group ref={setLayer('glass')}>
        <RoundedBox args={[0.9, 0.79, 0.012]} radius={0.02} smoothness={3} position={[0, 0.345, 0.103]} material={mats.glass} />
        {annotated && (
          <Html position={[-0.8, 0.62, 0.1]} center wrapperClass="layer-label-wrap">
            <div className="layer-label side-l" ref={setLabel(6)}><span>{LAYERS[6][2]}</span></div>
          </Html>
        )}
      </group>
    </group>
  );
});

export default Console;
