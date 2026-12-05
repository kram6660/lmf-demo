import {interpolate, Easing} from 'remotion';
export const W = 1080, H = 1920;
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const lerp = (f: number, a: number[], b: number[], ease = Easing.inOut(Easing.cubic)) =>
  interpolate(f, a, b, {...clamp, easing: ease});
export const rng = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// timing constants
export const T = {
  ringIn: 192, freeze: 360, unfreeze: 545, shatter: 528,
  red: 600, mask: 690, crack: 744, flash: 786, title: 792, end: 900,
};
// rain speed factor per frame (freezes during the deal ritual)
export const rainSpeed = (f: number) =>
  f < T.freeze ? 1 : f < T.freeze + 14 ? 1 - (f - T.freeze) / 14 : f < T.unfreeze ? 0 :
  f < T.unfreeze + 20 ? (f - T.unfreeze) / 20 * 1.6 : 1.6;
export const rainTime = (f: number) => { let s = 0; for (let i = 0; i < f; i++) s += rainSpeed(i); return s; };
// camera shake impulses
export const shake = (f: number) => {
  let x = 0, y = 0;
  for (const [at, amp] of [[T.shatter, 26], [T.red, 34], [T.crack, 18]] as const) {
    const d = f - at;
    if (d >= 0 && d < 24) { const k = amp * Math.exp(-d / 6); x += Math.sin(d * 2.7) * k; y += Math.cos(d * 3.3) * k; }
  }
  return {x, y};
};
export const GOLD = '#ffd37a', GOLD2 = '#ffb347', PINK = '#ff8fb8';
