import React from 'react';
import {useCurrentFrame, Easing} from 'remotion';
import tl from '../timeline.json';
import {T, lerp, GOLD, PINK} from './util';

const sans = '"Noto Sans SC", sans-serif', serif = '"Noto Serif SC", serif';
const shadow = '0 0 18px rgba(0,0,0,.9), 0 4px 10px rgba(0,0,0,.8)';

export const Tags: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= T.flash) return null;
  const place = f < T.freeze ? '雨夜·江边' : f < T.red ? '交易' : '故乡·尼伯龙根';
  const swap = Math.min(...[0, T.freeze, T.red].map(s => Math.abs(f - s)));
  const o = lerp(swap, [0, 12], [0, 1]) * lerp(f, [0, 20], [0, 1]);
  return (<>
    <div style={{position: 'absolute', left: 60, top: 170, fontFamily: serif, fontWeight: 900, fontSize: 38, color: '#fff', textShadow: shadow, letterSpacing: 4}}>
      《龙族》<span style={{color: GOLD}}>·</span> 路明非</div>
    <div style={{position: 'absolute', right: 60, top: 176, fontFamily: sans, fontSize: 32, color: GOLD, opacity: o, textShadow: shadow, letterSpacing: 6}}>— {place}</div>
  </>);
};

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const o = lerp(f, [6, 30, 165, 185], [0, 1, 1, 0]);
  const y = lerp(f, [6, 40], [30, 0], Easing.out(Easing.cubic));
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', opacity: o, transform: `translateY(${y}px)`}}>
      <div style={{fontFamily: serif, fontWeight: 900, fontSize: 92, color: '#fff', textShadow: shadow, letterSpacing: 6}}>衰仔 × 魔鬼</div>
      <div style={{fontFamily: serif, fontWeight: 900, fontSize: 70, color: GOLD, textShadow: shadow, marginTop: 10, letterSpacing: 10}}>四次交易</div>
    </div>
  );
};

export const Subs: React.FC = () => {
  const f = useCurrentFrame();
  const L = tl.lines.find(l => l.voice === 'narrator' && l.id !== 'h' && f >= l.from && f < l.to + 6);
  if (!L) return null;
  const chars = [...L.text]; const dur = (L.to - L.from) * .62;
  const o = lerp(f, [L.from, L.from + 5, L.to, L.to + 6], [0, 1, 1, 0]);
  const keyword = /魔鬼|四分之一|生命|兄弟|四次/;
  return (
    <div style={{position: 'absolute', left: 30, right: 30, top: 1640, textAlign: 'center', fontFamily: sans, fontWeight: 700, fontSize: 50, lineHeight: 1.35, whiteSpace: "nowrap", color: '#fff', textShadow: shadow, opacity: o}}>
      {(() => { const out: React.ReactNode[] = []; let i = 0; const txt = L.text;
        const m = [...txt.matchAll(new RegExp(keyword, 'g'))]; const hl = new Set<number>();
        m.forEach(x => { for (let k = 0; k < x[0].length; k++) hl.add(x.index! + k); });
        for (const ch of chars) { const show = (f - L.from) / dur * chars.length - i;
          out.push(<span key={i} style={{opacity: Math.max(0, Math.min(1, show)), color: hl.has(i) ? GOLD : '#fff', display: 'inline-block', transform: `translateY(${(1 - Math.max(0, Math.min(1, show))) * 14}px)`}}>{ch}</span>); i++; }
        return out; })()}
    </div>
  );
};

export const Bubbles: React.FC = () => {
  const f = useCurrentFrame();
  return (<>{tl.lines.filter(l => l.voice === 'devil').map((l, k) => {
    const o = lerp(f, [l.from - 4, l.from + 6, l.to, l.to + 8], [0, 1, 1, 0]);
    if (o <= 0) return null;
    const sc = lerp(f, [l.from - 4, l.from + 8], [.7, 1], Easing.out(Easing.back(2)));
    const top = k === 0 ? 1080 : 1180, left = k === 0 ? 120 : 330;
    return (
      <div key={l.id} style={{position: 'absolute', top, left, opacity: o, transform: `scale(${sc})`, transformOrigin: k === 0 ? '0% 100%' : '100% 100%',
        background: 'rgba(255,248,235,.96)', color: '#1a0f08', fontFamily: sans, fontWeight: 700, fontSize: 50, padding: '26px 40px', borderRadius: 40,
        boxShadow: `0 0 40px ${PINK}88, 0 0 0 3px ${GOLD}`}}>
        <div style={{fontSize: 26, color: '#b0466e', marginBottom: 6, letterSpacing: 4}}>路鸣泽</div>{l.text}
      </div>);
  })}</>);
};

export const Title: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.title) return null;
  const a = lerp(f, [T.title, T.title + 20], [0, 1]);
  const d = lerp(f, [T.title, T.title + 50], [1, 0], Easing.out(Easing.cubic));
  const z = lerp(f, [T.title, T.end], [1.08, 1], Easing.out(Easing.quad));
  const tag = lerp(f, [806, 830], [0, 1]);
  const C = 2 * Math.PI * 260;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#07080b', opacity: a}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs><filter id="tg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
        <g transform={`translate(540,820) scale(${z}) rotate(-90)`} filter="url(#tg)">
          <circle r={260} fill="none" stroke={GOLD} strokeWidth={6} strokeDasharray={C} strokeDashoffset={C * d} />
          <circle r={300} fill="none" stroke={GOLD} strokeOpacity={.3} strokeWidth={2} strokeDasharray="3 12" />
        </g>
      </svg>
      <div style={{position: 'absolute', top: 640, left: 0, right: 0, textAlign: 'center', transform: `scale(${z})`}}>
        <div style={{fontFamily: sans, fontSize: 34, color: GOLD, letterSpacing: 14}}>《龙族》人物志</div>
        <div style={{fontFamily: serif, fontWeight: 900, fontSize: 170, color: '#fff', letterSpacing: 24, marginTop: 20, textShadow: `0 0 40px ${GOLD}66`}}>路明非</div>
      </div>
      <div style={{position: 'absolute', top: 1260, left: 60, right: 60, textAlign: 'center', fontFamily: serif, fontWeight: 900, fontSize: 52, color: '#fff', opacity: tag, letterSpacing: 4, lineHeight: 1.6}}>
        他救下了所有人，<br /><span style={{color: GOLD}}>却留不住任何一个。</span>
      </div>
    </div>
  );
};
