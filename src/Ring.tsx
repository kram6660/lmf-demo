import React from 'react';
import {useCurrentFrame, Easing} from 'remotion';
import {T, lerp, GOLD, GOLD2} from './util';
import {RING, segAngles} from './FX';

const arc = (r: number, a0: number, a1: number) => {
  const p = (a: number) => [Math.cos(a * Math.PI / 180) * r, Math.sin(a * Math.PI / 180) * r];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${x0},${y0} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1},${y1}`;
};
const RUNES = '契約·以命換命·四分之一·LIFE·DEBT·ΛΩΣ·龍·契約·以命換命·四分之一·';

export const Ring: React.FC = () => {
  const f = useCurrentFrame();
  const inP = lerp(f, [T.ringIn, T.ringIn + 60], [0, 1], Easing.out(Easing.cubic));
  const ritual = lerp(f, [T.freeze, T.freeze + 30, T.unfreeze - 10, T.unfreeze + 10], [0, 1, 1, 0]);
  const up = lerp(f, [T.red, T.red + 40], [0, 1]);
  const gone = lerp(f, [T.mask - 10, T.mask + 20], [1, 0.0]);
  const cy = RING.cy - up * 330, sc = 1 - up * .45;
  const red = f >= T.red;
  const col = red ? '#ff7a55' : GOLD;
  const segs = [0, 1, 2, 3];
  const broken0 = f >= T.shatter;
  const pulse0 = lerp(f, [T.shatter - 40, T.shatter], [0, 1]);
  const flick = 0.75 + 0.25 * Math.sin(f * 0.9);
  if (f < T.ringIn || f >= T.flash) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: gone}}>
      <defs>
        <filter id="rg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <path id="runePath" d={`M0,-330 A330,330 0 1 1 -0.1,-330`} />
      </defs>
      <g transform={`translate(${RING.cx},${cy}) scale(${sc})`}>
        {/* ritual: contract runes + radial lines */}
        <g opacity={ritual}>
          <g transform={`rotate(${f * 0.6})`}>
            <text fill={GOLD} fontSize={30} letterSpacing={8} fontFamily="Noto Serif SC" opacity={.8}>
              <textPath href="#runePath">{RUNES}</textPath>
            </text>
          </g>
          <circle r={300} fill="none" stroke={GOLD} strokeOpacity={.5} strokeWidth={2} strokeDasharray="4 14" transform={`rotate(${-f})`} />
          {Array.from({length: 24}).map((_, i) => {
            const L = lerp(f, [T.freeze + i * 2, T.freeze + 40 + i * 2], [0, 1]);
            const a = i * 15 * Math.PI / 180;
            return <line key={i} x1={Math.cos(a) * 250} y1={Math.sin(a) * 250} x2={Math.cos(a) * (250 + 380 * L)} y2={Math.sin(a) * (250 + 380 * L)}
              stroke={GOLD2} strokeWidth={i % 2 ? 1.5 : 3} opacity={.6} />;
          })}
          {/* hexagram seal */}
          <g transform={`rotate(${-f * .8})`} opacity={.7}>
            <polygon points="0,-200 173,100 -173,100" fill="none" stroke={GOLD} strokeWidth={2.5} />
            <polygon points="0,200 173,-100 -173,-100" fill="none" stroke={GOLD} strokeWidth={2.5} />
          </g>
        </g>
        {/* base track */}
        <circle r={RING.r} fill="none" stroke="#ffffff" strokeOpacity={.08} strokeWidth={30} />
        <g filter="url(#rg)">
          {segs.map(i => {
            if (i === 0 && broken0) return null;
            const [a0, a1] = segAngles(i);
            const len = (a1 - a0) * Math.PI / 180 * RING.r;
            const draw = lerp(f, [T.ringIn + i * 10, T.ringIn + 40 + i * 10], [len, 0], Easing.out(Easing.cubic));
            const hot = i === 0 ? 1 + pulse0 * 1.5 : 1;
            const jitter = i === 0 && pulse0 > 0 ? Math.sin(f * 3) * 4 * pulse0 : 0;
            return <path key={i} d={arc(RING.r, a0, a1)} fill="none" stroke={i === 0 && pulse0 > .3 ? '#fff1c8' : col}
              strokeWidth={22 * hot} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={draw}
              transform={`translate(${jitter},${-jitter})`} opacity={(red ? flick : 1)} />;
          })}
        </g>
        {/* counter */}
        <text y={30} textAnchor="middle" fill="#fff" fontFamily="Noto Serif SC" fontWeight={900} fontSize={110} opacity={inP}>
          {broken0 ? '3' : '4'}<tspan fontSize={54} fill={col}>/4</tspan>
        </text>
        <text y={100} textAnchor="middle" fill={col} fontFamily="Noto Sans SC" fontSize={30} letterSpacing={10} opacity={inP * .9}>剩余生命</text>
      </g>
    </svg>
  );
};

export const Mask: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.mask || f >= T.flash) return null;
  const a = lerp(f, [T.mask, T.mask + 30], [0, 1]);
  const crack = lerp(f, [T.crack, T.crack + 20], [0, 1], Easing.out(Easing.quad));
  const split = lerp(f, [T.crack + 16, T.flash], [0, 1], Easing.in(Easing.cubic));
  const s = 1 + lerp(f, [T.mask, T.flash], [0, .12]);
  const half = (side: number) => (
    <g transform={`translate(${side * split * 70},${split * 30}) rotate(${side * split * 8})`}>
      <path d={side < 0
        ? 'M0,-230 C-120,-230 -190,-150 -190,-30 C-190,110 -100,220 0,250 L-20,120 L18,40 L-14,-40 L20,-120 Z'
        : 'M0,-230 C120,-230 190,-150 190,-30 C190,110 100,220 0,250 L-20,120 L18,40 L-14,-40 L20,-120 Z'}
        fill="#1a0b06" stroke="#ffcf7a" strokeWidth={5} />
      <path d={`M${side * 40},-40 Q${side * 95},-70 ${side * 140},-30 Q${side * 95},-10 ${side * 40},-20 Z`} fill="#ff4a2a" opacity={.9} />
      <path d={`M${side * 30},-130 Q${side * 110},-170 ${side * 170},-110`} stroke="#ffcf7a" strokeWidth={4} fill="none" />
      <path d={`M${side * 40},80 Q${side * 100},120 ${side * 120},170`} stroke="#ffcf7a" strokeWidth={3} fill="none" opacity={.7} />
    </g>
  );
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: a}}>
      <defs><filter id="mg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" result="b" />
        <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
      <g transform={`translate(540,800) scale(${s})`} filter="url(#mg)">
        {half(-1)}{half(1)}
        {/* the crack, glowing */}
        <path d="M0,-230 L20,-120 L-14,-40 L18,40 L-20,120 L0,250" fill="none" stroke="#fff6d8" strokeWidth={8}
          strokeDasharray={600} strokeDashoffset={600 * (1 - crack)} />
        {/* light behind the crack: the brother's face reveal */}
        <rect x={-6 - split * 70} y={-240} width={12 + split * 140} height={500} fill="#fff4d6" opacity={split * .9} />
      </g>
    </svg>
  );
};
