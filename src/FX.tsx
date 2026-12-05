import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import {rng, rainTime, T, W, H, lerp} from './util';

export const RING = {cx: 540, cy: 760, r: 230};
export const segAngles = (i: number) => [-90 + i * 90 + 4, -90 + i * 90 + 86];

export const FX: React.FC = () => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const drops = useMemo(() => { const r = rng(42); return Array.from({length: 900}, () => ({
    x: r() * (W + 400) - 200, y: r() * (H + 300), v: 26 + r() * 22, l: 30 + r() * 50, a: .15 + r() * .35, z: r()})); }, []);
  const shards = useMemo(() => { const r = rng(7); return Array.from({length: 420}, () => {
    const [a0, a1] = segAngles(0); const a = (a0 + r() * (a1 - a0)) * Math.PI / 180;
    const rr = RING.r + (r() - .5) * 26; return {sx: RING.cx + Math.cos(a) * rr, sy: RING.cy + Math.sin(a) * rr,
      ox: Math.cos(a), oy: Math.sin(a), dl: r() * 14, dur: 50 + r() * 40, s: 1.5 + r() * 3.5, home: r() < .7, spin: r() * 6};}); }, []);
  const meteors = useMemo(() => { const r = rng(99); return Array.from({length: 26}, () => ({
    t0: T.red + r() * (T.flash - T.red - 20), x: r() * W * 1.3, y: -100 + r() * 600, len: 200 + r() * 380, w: 1 + r() * 3})); }, []);

  useLayoutEffect(() => {
    const cv = ref.current!; const c = cv.getContext('2d')!;
    c.clearRect(0, 0, W, H);
    const rt = rainTime(f); const frozen = f >= T.freeze + 10 && f < T.unfreeze;
    const red = f >= T.red && f < T.flash;
    const rainVis = lerp(f, [T.flash, T.title], [1, 0]);
    // rain
    c.globalAlpha = 1;
    for (const d of drops) {
      const y = (d.y + rt * d.v) % (H + 300) - 150; const x = d.x - (y * 0.12);
      const sc = .5 + d.z;
      if (frozen) {
        c.fillStyle = `rgba(255,220,150,${d.a * 1.6 * rainVis})`;
        c.beginPath(); c.arc(x, y, 1.6 * sc, 0, 7); c.fill();
      } else {
        c.strokeStyle = red ? `rgba(255,150,120,${d.a * rainVis})` : `rgba(180,205,235,${d.a * rainVis})`;
        c.lineWidth = 1.4 * sc; c.beginPath(); c.moveTo(x, y); c.lineTo(x - d.l * .12 * sc, y - d.l * sc); c.stroke();
      }
    }
    // shatter shards
    if (f >= T.shatter && f < T.shatter + 110) {
      c.globalCompositeOperation = 'lighter';
      for (const s of shards) {
        const t = Math.max(0, Math.min(1, (f - T.shatter - s.dl) / s.dur)); if (t <= 0) { continue; }
        let x, y;
        if (s.home) {
          const e = t * t * (3 - 2 * t); const cx = s.sx + s.ox * 260, cy = s.sy + s.oy * 160 - 80; const tx = 540, ty = 1300;
          x = (1 - e) ** 2 * s.sx + 2 * (1 - e) * e * cx + e * e * tx; y = (1 - e) ** 2 * s.sy + 2 * (1 - e) * e * cy + e * e * ty;
        } else { const k = t * 120; x = s.sx + s.ox * k * 3.2; y = s.sy + s.oy * k * 3.2 + k * k * .02; }
        const al = s.home ? (t < .95 ? 1 : (1 - t) * 20) : 1 - t;
        c.fillStyle = `rgba(255,${190 + (s.s * 10 | 0)},110,${al})`;
        c.save(); c.translate(x, y); c.rotate(s.spin + t * 8); c.fillRect(-s.s, -s.s * .4, s.s * 2, s.s * .8); c.restore();
      }
      c.globalCompositeOperation = 'source-over';
    }
    // meteors
    if (red) {
      c.globalCompositeOperation = 'lighter';
      for (const m of meteors) {
        const d = f - m.t0; if (d < 0 || d > 26) continue;
        const p = d / 26; const hx = m.x - p * 900, hy = m.y + p * 1100;
        const g = c.createLinearGradient(hx, hy, hx + m.len * .63, hy - m.len * .77);
        g.addColorStop(0, `rgba(255,240,210,${1 - p})`); g.addColorStop(1, 'rgba(255,90,40,0)');
        c.strokeStyle = g; c.lineWidth = m.w; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + m.len * .63, hy - m.len * .77); c.stroke();
      }
      c.globalCompositeOperation = 'source-over';
    }
  }, [f]);
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />;
};
