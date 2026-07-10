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
  midnight: { body: '#1d2027', body2: '#171a20', btn: '#333949', dpad: '#2d3340' },
  bone: { body: '#e5e0d4', body2: '#dcd6c8', btn: '#d3ccbc', dpad: '#cac3b2' },
};

// [name, explodeOffsetZ, labelText, labelSide, labelAnchor, lateralXY]
// battery + buttons also slide sideways out of the stack (like the
// reference teardown) so the big boards never occlude them
export const LAYERS = [
  ['back', -1.05, 'Rear shell & chassis', 'r', [0.5, 0.2, -0.05], [0, 0]],
  ['battery', -0.55, '2,400 mAh battery', 'r', [0.27, -0.3, 0.015], [1.0, 0.8]],
  ['pcb', -0.14, 'FPGA mainboard', 'l', [-0.43, 0.28, 0.02], [0, 0]],
  ['buttons', 0.30, 'Button membranes', 'l', [-0.4, -0.3, 0.1], [-0.85, 0.02]],
  ['front', 0.62, 'Front outer shell', 'l', [-0.5, -0.52, 0.06], [0, 0]],
  ['lcd', 0.95, '3.5″ LCD panel', 'r', [0.44, 0.42, 0.09], [0, 0]],
  ['glass', 1.28, 'Tempered top glass', 'l', [-0.46, 0.6, 0.1], [0, 0]],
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

// green board + gold traces so the mainboard reads as a PCB when exploded
function usePcbTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 384;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0f2d1e';
    ctx.fillRect(0, 0, 256, 384);
    let seed = 7;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    ctx.strokeStyle = 'rgba(201,162,39,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 46; i++) {
      let x = rand() * 256, y = rand() * 384;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < 3; s++) {
        if (rand() > 0.5) x = Math.min(256, x + rand() * 70); else y = Math.min(384, y + rand() * 70);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = 'rgba(201,162,39,0.8)';
      ctx.fillRect(x - 2, y - 2, 5, 5);
    }
    ctx.fillStyle = 'rgba(220,224,230,0.85)';
    for (let i = 0; i < 26; i++) ctx.fillRect(rand() * 246, rand() * 374, 7, 4);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

// silver cell with a printed wrap band
function useBatteryTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 196;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ced3dc';
    ctx.fillRect(0, 0, 256, 196);
    ctx.fillStyle = '#2b3140';
    ctx.font = '700 22px Inter, sans-serif';
    ctx.fillText('POCKET CELL', 42, 92);
    ctx.font = '500 17px Inter, sans-serif';
    ctx.fillText('2400 mAh · Li-ion', 42, 122);
    ctx.fillStyle = '#2b5bff';
    ctx.fillRect(0, 40, 256, 6);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(0, 150, 256, 8);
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
  const pcbTex = usePcbTexture();
  const battTex = useBatteryTexture();

  const mats = useMemo(() => ({
    body: new THREE.MeshPhysicalMaterial({ color: v.body, roughness: 0.5, metalness: 0.04, envMapIntensity: 1, clearcoat: 0.3, clearcoatRoughness: 0.5 }),
    body2: new THREE.MeshPhysicalMaterial({ color: v.body2, roughness: 0.56, metalness: 0.04, envMapIntensity: 0.9, clearcoat: 0.25, clearcoatRoughness: 0.55 }),
    btn: new THREE.MeshPhysicalMaterial({ color: v.btn, roughness: 0.38, metalness: 0.06, envMapIntensity: 1.2, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
    dpad: new THREE.MeshPhysicalMaterial({ color: v.dpad, roughness: 0.32, metalness: 0.12, envMapIntensity: 1.35, clearcoat: 0.5, clearcoatRoughness: 0.28 }),
    green: new THREE.MeshStandardMaterial({ color: '#84b394', roughness: 0.5 }),
    dark: new THREE.MeshStandardMaterial({ color: '#0a0a0b', roughness: 0.6 }),
    membrane: new THREE.MeshStandardMaterial({ color: '#4a505f', roughness: 0.9, metalness: 0 }),
    battery: new THREE.MeshStandardMaterial({ map: battTex, roughness: 0.45, metalness: 0.15, emissive: '#343a46', emissiveIntensity: 0.5 }),
    pcbMat: new THREE.MeshStandardMaterial({ map: pcbTex, roughness: 0.42, metalness: 0.18 }),
    chip: new THREE.MeshStandardMaterial({ color: '#141417', roughness: 0.28, metalness: 0.45 }),
    gold: new THREE.MeshStandardMaterial({ color: '#c9a227', roughness: 0.32, metalness: 0.9 }),
    bezel: new THREE.MeshStandardMaterial({ map: bezelTex, roughness: 0.28, metalness: 0.05 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: '#b9c2d4', transparent: true, opacity: 0.2, roughness: 0.05,
      metalness: 0, envMapIntensity: 2.4, clearcoat: 1, clearcoatRoughness: 0.08,
      depthWrite: false,
    }),
  }), [v, bezelTex, pcbTex, battTex]);

  const setLayer = (name) => (el) => {
    if (layersRef && el) layersRef.current[name] = el;
  };
  const setLabel = (i) => (el) => {
    if (layersRef && el) {
      layersRef.current.labelEls = layersRef.current.labelEls || [];
      layersRef.current.labelEls[i] = el;
    }
  };

  // dot sits on the part; line + text extend outward to the label side
  const label = (i) => {
    if (!annotated) return null;
    const [, , text, side, anchor] = LAYERS[i];
    return (
      <Html position={anchor} wrapperClass="layer-label-wrap" zIndexRange={[5, 5]}>
        <div className={`layer-label side-${side}`} ref={setLabel(i)}>
          {side === 'r' && <><span className="ll-dot" /><span className="ll-line" /></>}
          <span className="ll-text">{text}</span>
          {side === 'l' && <><span className="ll-line" /><span className="ll-dot" /></>}
        </div>
      </Html>
    );
  };

  const faceBtnOffsets = [[0, 0.095], [0.095, 0], [-0.095, 0], [0, -0.095]];

  return (
    <group ref={ref} dispose={null}>
      {/* ---- back shell ---- */}
      <group ref={setLayer('back')}>
        <RoundedBox args={[1, 1.55, 0.075]} radius={0.055} smoothness={8} position={[0, 0, -0.0475]} material={mats.body2} castShadow />
        {/* bottom ports: USB-C x2 + jack */}
        <mesh position={[-0.1, -0.762, -0.03]} material={mats.dark}><boxGeometry args={[0.1, 0.06, 0.035]} /></mesh>
        <mesh position={[0.1, -0.762, -0.03]} material={mats.dark}><boxGeometry args={[0.1, 0.06, 0.035]} /></mesh>
        <mesh position={[0.33, -0.762, -0.03]} rotation={[Math.PI / 2, 0, 0]} material={mats.dark}><cylinderGeometry args={[0.022, 0.022, 0.06, 16]} /></mesh>
        {label(0)}
      </group>

      {/* ---- battery ---- */}
      <group ref={setLayer('battery')}>
        <RoundedBox args={[0.52, 0.42, 0.03]} radius={0.012} smoothness={4} position={[0, -0.3, -0.002]} material={mats.battery} />
        <mesh position={[0.2, -0.07, -0.002]} material={mats.gold}><boxGeometry args={[0.07, 0.045, 0.028]} /></mesh>
        {label(1)}
      </group>

      {/* ---- PCB / mainboard ---- */}
      <group ref={setLayer('pcb')}>
        <RoundedBox args={[0.84, 1.32, 0.022]} radius={0.02} smoothness={3} position={[0, 0, 0.012]} material={mats.pcbMat} />
        <mesh position={[0, 0.28, 0.03]} material={mats.chip}><boxGeometry args={[0.24, 0.24, 0.015]} /></mesh>
        <mesh position={[-0.24, -0.05, 0.03]} material={mats.chip}><boxGeometry args={[0.13, 0.1, 0.012]} /></mesh>
        <mesh position={[0.22, -0.1, 0.03]} material={mats.chip}><boxGeometry args={[0.1, 0.16, 0.012]} /></mesh>
        <mesh position={[0, -0.52, 0.03]} material={mats.gold}><boxGeometry args={[0.5, 0.05, 0.014]} /></mesh>
        <mesh position={[0, 0.28, 0.039]} material={mats.gold}><boxGeometry args={[0.26, 0.015, 0.004]} /></mesh>
        {label(2)}
      </group>

      {/* ---- buttons / membranes ---- */}
      <group ref={setLayer('buttons')}>
        {/* conductive membrane sheet (hidden when assembled, reads on teardown) */}
        <RoundedBox args={[0.66, 0.55, 0.014]} radius={0.03} smoothness={3} position={[0, -0.42, 0.005]} material={mats.membrane} />
        {/* d-pad */}
        <group position={[-0.25, -0.3, 0.098]}>
          <RoundedBox args={[0.24, 0.075, 0.05]} radius={0.014} smoothness={4} material={mats.dpad} castShadow />
          <RoundedBox args={[0.075, 0.24, 0.05]} radius={0.014} smoothness={4} material={mats.dpad} castShadow />
        </group>
        {/* face buttons */}
        {faceBtnOffsets.map(([dx, dy], i) => (
          <mesh key={i} position={[0.26 + dx, -0.28 + dy, 0.098]} rotation={[Math.PI / 2, 0, 0]} material={mats.btn} castShadow>
            <cylinderGeometry args={[0.048, 0.052, 0.052, 36]} />
          </mesh>
        ))}
        {/* system pills */}
        {[[0.06, -0.64], [0.19, -0.665], [0.32, -0.64]].map(([x, y], i) => (
          <mesh key={`p${i}`} position={[x, y, 0.088]} rotation={[Math.PI / 2, 0, 0]} material={mats.btn}>
            <cylinderGeometry args={[0.026, 0.028, 0.03, 24]} />
          </mesh>
        ))}
        {label(3)}
      </group>

      {/* ---- front shell ---- */}
      <group ref={setLayer('front')}>
        <RoundedBox args={[1, 1.55, 0.075]} radius={0.055} smoothness={8} position={[0, 0, 0.0425]} material={mats.body} castShadow />
        {/* power slider + green cart-lock on left edge */}
        <mesh position={[-0.502, 0.44, 0.03]} material={mats.dark}><boxGeometry args={[0.022, 0.12, 0.035]} /></mesh>
        <mesh position={[-0.502, 0.26, 0.03]} material={mats.green}><boxGeometry args={[0.022, 0.07, 0.03]} /></mesh>
        {label(4)}
      </group>

      {/* ---- LCD assembly (bezel + live panel) ---- */}
      <group ref={setLayer('lcd')}>
        <RoundedBox args={[0.86, 0.75, 0.014]} radius={0.02} smoothness={4} position={[0, 0.345, 0.086]} material={mats.bezel} />
        <mesh position={[0, 0.365, 0.0945]} material={screenMaterial}>
          <planeGeometry args={[0.66, 0.56]} />
        </mesh>
        {label(5)}
      </group>

      {/* ---- top glass ---- */}
      <group ref={setLayer('glass')}>
        <RoundedBox args={[0.9, 0.79, 0.012]} radius={0.02} smoothness={4} position={[0, 0.345, 0.103]} material={mats.glass} />
        {label(6)}
      </group>
    </group>
  );
});

export default Console;
