import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {useCurrentFrame, interpolate, Easing} from 'remotion';
import {T, shake} from '../util';

type K = [number, number[], number[]];
const KEYS: K[] = [
  [0, [0.3, 0.9, 6.5], [0, 1.6, -6]],
  [180, [0.5, 1.5, 3.6], [0, 2.2, -4]],
  [330, [1.3, 1.1, 3.3], [0, 3.0, -3]],
  [359.9, [1.4, 1.05, 3.2], [0, 3.05, -3]],
];
const KEYS2: K[] = [
  [599.9, [0, 0.4, 6.2], [0, 3.4, -4]], // (cut lands here at 600)
  [T.flash, [0, 1.9, 3.2], [0, 3.5, -3.7]],
];
const at = (keys: K[], f: number, i: 1 | 2) => [0, 1, 2].map(c => interpolate(f, keys.map(k => k[0]), keys.map(k => k[i][c]),
  {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)}));

export const Rig: React.FC = () => {
  const f = useCurrentFrame(); const cam = useThree(s => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    let p: number[], t: number[];
    if (f < T.freeze) { p = at(KEYS, f, 1); t = at(KEYS, f, 2); }
    else if (f < T.red) { // orbit during the deal ritual, then push in
      const k = interpolate(f, [T.freeze, T.unfreeze], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
      const a = .3 - k * .8; const r = 4.4 - interpolate(f, [T.unfreeze, T.red], [0, 1.2], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      p = [Math.sin(a) * r, 1.0 + k * .3, -1 + Math.cos(a) * r]; t = [0, 2.6, -2.6];
    } else { const g = Math.min(f, T.flash); p = at(KEYS2, Math.max(g, 600), 1); t = at(KEYS2, Math.max(g, 600), 2); }
    const s = shake(f); cam.position.set(p[0] + s.x / 260, p[1] + s.y / 260, p[2]);
    cam.lookAt(t[0], t[1], t[2]); cam.fov = 50 - (f >= T.red ? interpolate(f, [600, 606, 640], [0, -8, 0], {extrapolateRight: 'clamp'}) : 0);
    cam.near = .05; cam.far = 800; cam.updateProjectionMatrix();
  }, [f, cam]);
  return null;
};
