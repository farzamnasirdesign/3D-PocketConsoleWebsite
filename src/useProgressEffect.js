import { useEffect } from 'react';
import { onProgress } from './store.js';

// Subscribe a DOM-writing callback to global scroll progress.
// fn(p) runs on every scroll update + once on mount.
export function useProgressEffect(fn) {
  useEffect(() => onProgress(fn), []); // eslint-disable-line react-hooks/exhaustive-deps
}
