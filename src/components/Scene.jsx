// R3F stage: transparent canvas over the DOM backdrop, studio
// lightformer environment, cinematic post stack.
import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import Rig from './Rig.jsx';
import DiveWorld from './DiveWorld.jsx';
import { isCoarse, prefersReducedMotion } from '../store.js';

export default function Scene() {
  const light = !isCoarse && !prefersReducedMotion;
  return (
    <div className="canvas-holder" aria-hidden="true">
      <Canvas
        dpr={[1, light ? 2 : 1.5]}
        gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0, 3.6], fov: 34 }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          {/* key / fill / rim */}
          <ambientLight intensity={0.35} />
          <directionalLight position={[2.5, 3, 4]} intensity={1.6} castShadow />
          <directionalLight position={[-3, 1, 2]} intensity={0.5} color="#8fa4ff" />
          <spotLight position={[-2, 4, -3]} intensity={3} angle={0.5} penumbra={1} color="#dfe6ff" />
          {/* local studio environment — no network HDRI */}
          <Environment resolution={256} frames={1}>
            <Lightformer intensity={1.1} position={[0, 2.5, -2]} scale={[8, 2, 1]} color="#e8ecff" />
            <Lightformer intensity={0.7} position={[-4, 1, 2]} rotation-y={Math.PI / 2} scale={[5, 1.4, 1]} />
            <Lightformer intensity={1.4} position={[4, 1.5, 1.5]} rotation-y={-Math.PI / 2} scale={[5, 1.8, 1]} color="#dfe8ff" />
            <Lightformer intensity={0.5} position={[0, -3, 2]} scale={[6, 1.5, 1]} color="#3d4a7a" />
          </Environment>
          <Rig />
          <DiveWorld />
          {/* MSAA on the composer keeps edges crisp (canvas AA is bypassed by post) */}
          <EffectComposer multisampling={light ? 4 : 0}>
            <Bloom mipmapBlur intensity={0.5} luminanceThreshold={0.74} luminanceSmoothing={0.2} radius={0.68} />
            <Vignette offset={0.24} darkness={0.62} />
            {light && <Noise premultiply opacity={0.05} />}
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
}
