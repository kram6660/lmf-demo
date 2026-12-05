import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {rng, T, lerp, W} from './util';

const buildings = (seed: number, base: number, minH: number, maxH: number, minW: number, maxW: number) => {
  const r = rng(seed); const out: {x: number; w: number; h: number; win: {x: number; y: number; ph: number}[]}[] = [];
  let x = -40;
  while (x < W + 40) {
    const w = minW + r() * (maxW - minW), h = minH + r() * (maxH - minH);
    const win: any[] = [];
    for (let yy = base - h + 18; yy < base - 14; yy += 22) for (let xx = x + 8; xx < x + w - 10; xx += 16)
      if (r() < 0.22) win.push({x: xx, y: yy, ph: r() * 100});
    out.push({x, w, h, win}); x += w + r() * 6;
  }
  return out;
};

export const City: React.FC = () => {
  const f = useCurrentFrame();
  const far = useMemo(() => buildings(3, 1330, 120, 330, 50, 120), []);
  const near = useMemo(() => buildings(9, 1380, 60, 220, 70, 160), []);
  const red = lerp(f, [T.red - 4, T.red + 6, T.flash, T.title], [0, 1, 1, 0]);
  const vis = lerp(f, [T.flash, T.title], [1, 0]);
  const winCol = red > .5 ? '#ff9a6a' : '#ffd88a';
  const par = lerp(f, [0, T.freeze], [0, -30]);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: vis}}>
      <defs>
        <linearGradient id="river" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={red > .5 ? '#2a0605' : '#0a1420'} />
          <stop offset="1" stopColor="#020407" />
        </linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      <g transform={`translate(${par * .5},0)`} opacity={0.55}>
        {far.map((b, i) => <rect key={i} x={b.x} y={1330 - b.h} width={b.w} height={b.h} fill="#0b1018" />)}
      </g>
      <g transform={`translate(${par},0)`}>
        {near.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={1380 - b.h} width={b.w} height={b.h} fill="#05080d" />
            {b.win.map((w, j) => {
              const on = Math.sin(w.ph + f * 0.02 * (j % 3)) > -0.7;
              return on ? <rect key={j} x={w.x} y={w.y} width={7} height={10} fill={winCol} opacity={0.75} /> : null;
            })}
          </g>
        ))}
      </g>
      <rect x={0} y={1380} width={1080} height={540} fill="url(#river)" />
      {/* reflections */}
      <g filter="url(#glow)" opacity={0.5}>
        {near.slice(0, 40).map((b, i) => (
          <rect key={i} x={b.x + b.w * .3 + Math.sin(f * .05 + i) * 6} y={1392 + (i % 5) * 26} width={b.w * .3} height={4}
            fill={winCol} opacity={0.35 + 0.3 * Math.sin(f * .08 + i * 1.7)} />
        ))}
      </g>
      {/* embankment railing */}
      <rect x={0} y={1560} width={1080} height={360} fill="#020305" />
      <rect x={0} y={1548} width={1080} height={8} fill="#11161d" />
      {Array.from({length: 28}).map((_, i) => <rect key={i} x={i * 40} y={1500} width={4} height={50} fill="#0d1117" />)}
      <rect x={0} y={1498} width={1080} height={5} fill="#141a22" />
    </svg>
  );
};

export const Hero: React.FC = () => {
  const f = useCurrentFrame();
  const vis = lerp(f, [T.flash, T.title], [1, 0]);
  const breathe = Math.sin(f / 22) * 2;
  const hood = lerp(f, [T.red, T.red + 30], [0, 1]);
  const rim = f >= T.freeze && f < T.unfreeze ? '#ffd37a' : hood > .5 ? '#ff5a3c' : '#8fb4d8';
  const inject = lerp(f, [T.shatter + 30, T.shatter + 60, T.shatter + 90], [0, 1, 0.25]);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: vis}}>
      <defs>
        <filter id="rim" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
        <radialGradient id="core"><stop offset="0" stopColor="#fff3c4" /><stop offset=".4" stopColor="#ffb347" /><stop offset="1" stopColor="#ffb347" stopOpacity="0" /></radialGradient>
      </defs>
      <g transform={`translate(540,${1560 + breathe * .3})`}>
        {[0, 1].map(k => (
          <g key={k} filter={k === 0 ? 'url(#rim)' : undefined} fill={k === 0 ? 'none' : '#020203'} stroke={k === 0 ? rim : 'none'} strokeWidth={k === 0 ? 7 : 0} opacity={k === 0 ? .9 : 1}>
            {/* legs */}
            <path d="M-40,-150 L-48,0 L-20,0 L-8,-140 L8,-140 L20,0 L48,0 L40,-150 Z" />
            {/* hoodie torso */}
            <path d={`M-78,-330 Q-92,-250 -70,-150 L70,-150 Q92,-250 78,-330 Q60,-372 0,-378 Q-60,-372 -78,-330 Z`} />
            {/* arms (hands in pockets) */}
            <path d="M-78,-325 Q-108,-250 -84,-185 L-62,-190 Q-74,-250 -58,-300 Z" />
            <path d="M78,-325 Q108,-250 84,-185 L62,-190 Q74,-250 58,-300 Z" />
            {/* head + hood */}
            <path d={`M-52,-372 Q-62,-440 -30,-470 Q0,-490 30,-470 Q62,-440 52,-372 Q0,-360 -52,-372 Z`} />
          </g>
        ))}
        <circle cx={0} cy={-260} r={90} fill="url(#core)" opacity={inject} />
      </g>
    </svg>
  );
};
