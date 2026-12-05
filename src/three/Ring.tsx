import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, Easing} from 'remotion';
import {T, lerp, rng} from '../util';
import {mix, RINGPOS, CHEST, SEG} from './common';

const runeTex = () => {
  const c = document.createElement('canvas'); c.width = 4096; c.height = 128; const g = c.getContext('2d')!;
  g.fillStyle = 'rgba(0,0,0,0)'; g.fillRect(0, 0, 4096, 128); g.fillStyle = '#ffd27a';
  g.font = '900 84px "Noto Serif SC"'; g.textBaseline = 'middle';
  const s = '契約 · 以命換命 · 四分之一 · LIFE · DEBT · 龍 · ';
  let x = 0; while (x < 4096) { g.fillText(s, x, 64); x += g.measureText(s).width; }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
// cylinder band carrying the runes
const RuneBand: React.FC<{r: number; o: number; rot: number}> = ({r, o, rot}) => {
  const tex = useMemo(runeTex, []);
  return (
    <mesh rotation={[Math.PI / 2, rot, 0]}>
      <cylinderGeometry args={[r, r, .22, 128, 1, true]} />
      <meshBasicMaterial map={tex} transparent opacity={o} side={THREE.DoubleSide} toneMapped={false} color={[1.6, 1.1, .5]} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>);
};

export const LifeRing: React.FC = () => {
  const f = useCurrentFrame();
  const {gold, red} = mix(f);
  if (f < T.ringIn || f >= T.flash) return null;
  const R = 1.25;
  const ritual = lerp(f, [T.freeze, T.freeze + 30, T.unfreeze - 10, T.unfreeze + 10], [0, 1, 1, 0]);
  const pulse0 = lerp(f, [T.shatter - 40, T.shatter], [0, 1]);
  const up = lerp(f, [T.red, T.red + 40], [0, 1]);
  const gone = lerp(f, [T.mask - 10, T.mask + 20], [1, 0]);
  const flick = f >= T.red ? .7 + .3 * Math.sin(f * .9) : 1;
  const base = f >= T.red ? new THREE.Color(2.6, .55, .3) : new THREE.Color(2.4, 1.5, .55);
  return (
    <group position={[RINGPOS.x, RINGPOS.y + up * 1.6, RINGPOS.z - up * 2]} rotation={[0, Math.sin(f / 60) * .25, 0]} scale={1 - up * .3}>
      {[0, 1, 2, 3].map(i => {
        if (i === 0 && f >= T.shatter) return null;
        const [a0, a1] = SEG(i); const grow = lerp(f, [T.ringIn + i * 10, T.ringIn + 45 + i * 10], [0.001, 1], Easing.out(Easing.cubic));
        const c = base.clone().multiplyScalar((i === 0 ? 1 + pulse0 * 1.2 : 1) * flick * gone);
        const j = i === 0 ? Math.sin(f * 3) * .03 * pulse0 : 0;
        return (
          <mesh key={i} rotation={[0, 0, -a1 + (a1 - a0) * (1 - grow)]} position={[j, -j, 0]}>
            <torusGeometry args={[R, .055 + (i === 0 ? pulse0 * .03 : 0), 16, 96, (a1 - a0) * grow]} />
            <meshBasicMaterial color={c} toneMapped={false} />
          </mesh>);
      })}
      <mesh><torusGeometry args={[R, .02, 8, 128]} /><meshBasicMaterial color={[.3, .3, .35]} transparent opacity={.4 * gone} /></mesh>
      {ritual > 0 && <>
        <group rotation={[0, 0, 0]}><RuneBand r={1.75} o={ritual} rot={f * .01} /></group>
        <group rotation={[.5, .3, 0]}><RuneBand r={2.2} o={ritual * .6} rot={-f * .007} /></group>
        {/* sealing hexagram */}
        {[0, Math.PI].map((r0, k) => (
          <mesh key={k} rotation={[0, 0, r0 + f * (k ? .01 : -.01)]}>
            <torusGeometry args={[1.0, .012, 4, 3]} /><meshBasicMaterial color={[1.8, 1.2, .5]} toneMapped={false} transparent opacity={ritual} />
          </mesh>))}
        {/* radial gold beams */}
        {Array.from({length: 18}).map((_, i) => {
          const a = i / 18 * Math.PI * 2; const L = lerp(f, [T.freeze + i, T.freeze + 35 + i], [0.01, 1]) * 5;
          return (<mesh key={i} position={[Math.cos(a) * (1.4 + L / 2), Math.sin(a) * (1.4 + L / 2), 0]} rotation={[0, 0, a - Math.PI / 2]}>
            <boxGeometry args={[.012, L, .012]} /><meshBasicMaterial color={[1.5, .95, .35]} toneMapped={false} transparent opacity={ritual * .7} blending={THREE.AdditiveBlending} />
          </mesh>);
        })}
      </>}
    </group>
  );
};

// volumetric god-ray cone during ritual
export const Shaft: React.FC = () => {
  const f = useCurrentFrame(); const {gold} = mix(f);
  if (gold <= 0) return null;
  return (<mesh position={[0, 6, -1.5]}>
    <coneGeometry args={[2.4, 12, 48, 1, true]} />
    <meshBasicMaterial color={[1.2 * gold, .8 * gold, .35 * gold]} transparent opacity={.07} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
  </mesh>);
};

export const Shards: React.FC = () => {
  const f = useCurrentFrame(); const ref = useRef<THREE.InstancedMesh>(null); const N = 1800;
  const P = useMemo(() => { const r = rng(17); const [a0, a1] = SEG(0); return Array.from({length: N}, () => {
    const a = -(a0 + r() * (a1 - a0)); const rr = 1.25 + (r() - .5) * .14;
    return {p: new THREE.Vector3(RINGPOS.x + Math.cos(a) * rr, RINGPOS.y + Math.sin(a) * rr, RINGPOS.z + (r() - .5) * .1),
      o: new THREE.Vector3(Math.cos(a), Math.sin(a), (r() - .3) * 1.5).normalize(), dl: r() * 12, dur: 45 + r() * 45, s: .008 + r() * .022, home: r() < .65,
      ax: new THREE.Vector3(r() - .5, r() - .5, r() - .5).normalize()}; }); }, []);
  const vis = f >= T.shatter && f < T.shatter + 110;
  useLayoutEffect(() => {
    if (!vis) return; const m = new THREE.Matrix4(); const q = new THREE.Quaternion(); const v = new THREE.Vector3();
    P.forEach((s, i) => {
      const t = Math.max(0, Math.min(1, (f - T.shatter - s.dl) / s.dur)); let sc = s.s;
      if (s.home) { const e = t * t * (3 - 2 * t); const c = s.p.clone().addScaledVector(s.o, 2.2).add(new THREE.Vector3(0, .5, 1.2));
        v.copy(s.p).multiplyScalar((1 - e) ** 2).addScaledVector(c, 2 * (1 - e) * e).addScaledVector(CHEST, e * e); if (t > .97) sc = 0; }
      else { const k = t * 4; v.copy(s.p).addScaledVector(s.o, k).add(new THREE.Vector3(0, -k * k * .15, 0)); sc *= 1 - t; }
      if (t <= 0) v.copy(s.p);
      q.setFromAxisAngle(s.ax, t * 14); m.compose(v, q, new THREE.Vector3(sc, sc, sc)); ref.current!.setMatrixAt(i, m);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [f, vis]);
  const geo = useMemo(() => new THREE.TetrahedronGeometry(1), []);
  return <instancedMesh ref={ref} args={[geo, undefined, N]} visible={vis} frustumCulled={false}>
    <meshBasicMaterial color={[2.2, 1.4, .5]} toneMapped={false} />
  </instancedMesh>;
};
