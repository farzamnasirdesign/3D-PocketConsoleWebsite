// LCD screen shader: pixel grid + scanlines + glitch/RGB-shift swap transition.
// Colors are pushed >1.0 so the Bloom pass picks the screen up as a glow source.
import * as THREE from 'three';

export function createScreenMaterial(texA, texB) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTexA: { value: texA },
      uTexB: { value: texB },
      uMix: { value: 0 },        // 0 = texA, 1 = texB
      uGlitch: { value: 1 },     // transition style strength
      uTime: { value: 0 },
      uBrightness: { value: 1 }, // dims to standby in footer
      uWhiteout: { value: 0 },   // screen blows out white as the camera dives in
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTexA;
      uniform sampler2D uTexB;
      uniform float uMix;
      uniform float uGlitch;
      uniform float uTime;
      uniform float uBrightness;
      uniform float uWhiteout;
      varying vec2 vUv;

      float hash(float n) { return fract(sin(n) * 43758.5453123); }
      float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

      vec3 shiftSample(sampler2D t, vec2 uv, float amt) {
        float r = texture2D(t, uv + vec2(amt, 0.0)).r;
        float g = texture2D(t, uv).g;
        float b = texture2D(t, uv - vec2(amt, 0.0)).b;
        return vec3(r, g, b);
      }

      void main() {
        vec2 uv = vUv;
        // transition energy peaks mid-swap (kept subtle — clean, not broken-signal)
        float energy = uGlitch * (1.0 - abs(2.0 * uMix - 1.0));
        // faint horizontal slice drift
        float band = floor(uv.y * 18.0);
        uv.x += (hash(band + floor(uTime * 8.0)) - 0.5) * 0.045 * energy * energy;
        float shift = 0.005 * energy;
        vec3 a = shiftSample(uTexA, uv, shift);
        vec3 b = shiftSample(uTexB, uv, shift);
        // wide, soft pixel-dissolve between frames
        float d = hash2(floor(uv * vec2(40.0, 36.0)));
        float m = smoothstep(d - 0.35, d + 0.35, uMix * 1.7 - 0.35);
        vec3 col = mix(a, b, m);
        // LCD sub-pixel grid
        vec2 cell = fract(uv * vec2(160.0, 144.0));
        float grid = 0.82 + 0.18 * step(0.18, cell.x) * step(0.18, cell.y);
        // scanlines
        float scan = 0.93 + 0.07 * sin(uv.y * 144.0 * 6.28318);
        col *= grid * scan;
        // slight vignette on the panel itself
        float vig = 1.0 - 0.35 * length(uv - 0.5);
        // overdrive for bloom
        col *= vig * uBrightness * 1.55;
        // dive whiteout — hot enough that bloom floods the frame
        col = mix(col, vec3(1.6), uWhiteout);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  mat.toneMapped = false;
  return mat;
}
