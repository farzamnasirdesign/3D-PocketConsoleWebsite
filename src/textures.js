// Wraps the pixel-art canvases from pixels.js into three.js
// CanvasTextures. Lives in the lazy WebGL chunk.
import * as THREE from 'three';
import { getGameFrames } from './pixels.js';

function toTexture(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  return tex;
}

let cache = null;
export function getGameTextures() {
  if (cache) return cache;
  const frames = getGameFrames();
  cache = {
    visualizer: { ...frames.visualizer, texture: toTexture(frames.visualizer.canvas) },
    games: frames.games.map((g) => ({ ...g, texture: toTexture(g.canvas) })),
    meta: frames.meta,
  };
  return cache;
}
