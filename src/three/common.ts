import * as THREE from 'three';
import {T, lerp} from '../util';
export const mix = (f: number) => ({
  gold: lerp(f, [T.freeze, T.freeze + 20, T.unfreeze, T.unfreeze + 25], [0, 1, 1, 0]),
  red: lerp(f, [T.red - 2, T.red + 4, T.flash, T.flash + 6], [0, 1, 1, 0]),
});
export const GOLD = new THREE.Color('#ffc65c'), HOT = new THREE.Color('#fff0c0'), RED = new THREE.Color('#ff4a2a'), COLD = new THREE.Color('#9cc3ff');
export const RINGPOS = new THREE.Vector3(0, 3.3, -3.2);
export const CHEST = new THREE.Vector3(0, 1.35, 0);
export const SEG = (i: number) => [(-90 + i * 90 + 4) * Math.PI / 180, (-90 + i * 90 + 86) * Math.PI / 180];
