import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, Easing} from 'remotion';
import {T, lerp, rng} from '../util';
import {RINGPOS} from './common';

const maskHalf = (side: number) => {
  const g = new THREE.SphereGeometry(1, 64, 64, side < 0 ? 0 : Math.PI / 2, Math.PI / 2, 0, Math.PI);
  return g;
};
export const Mask: React.FC = () => {
  const f = useCurrentFrame();
  const geos = useMemo(() => [-1, 1].map(maskHalf), []);
  if (f < T.mask || f >= T.flash) return null;
  const a = lerp(f, [T.mask, T.mask + 30], [0, 1]);
  const rise = lerp(f, [T.mask, T.mask + 40], [-1.2, 0], Easing.out(Easing.cubic));
  const split = lerp(f, [T.crack + 10, T.flash], [0, 1], Easing.in(Easing.cubic));
  const crack = lerp(f, [T.crack, T.crack + 14], [0, 1]);
  return (
    <group position={[RINGPOS.x, RINGPOS.y + .3 + rise, RINGPOS.z - .5]} scale={[.95, 1.2, .55]} rotation={[0, Math.sin(f / 40) * .15, 0]}>
      {[-1, 1].map((s, k) => (
        <group key={k} position={[s * split * .5, -split * .1, split * .2]} rotation={[0, s * split * .5, s * split * .12]}>
          <mesh geometry={geos[k]}>
            <meshStandardMaterial color="#1a120c" metalness={1} roughness={.35} emissive="#ff3a10" emissiveIntensity={.02 + crack * .06} transparent opacity={a} side={THREE.DoubleSide} />
          </mesh>
          {/* eye slit */}
          <mesh position={[s * .38, .12, .93]} rotation={[0, s * .35, s * -.25]}>
            <boxGeometry args={[.32, .06, .02]} /><meshBasicMaterial color={[6, .8, .3]} toneMapped={false} transparent opacity={a} />
          </mesh>
        </group>))}
      {/* light pouring out of the crack */}
      <mesh position={[0, 0, .6]} scale={[.02 + split * .9, 1.05, 1]}>
        <planeGeometry args={[1, 2]} />
        <meshBasicMaterial color={[3 * crack, 2.6 * crack, 2 * crack]} toneMapped={false} transparent opacity={crack} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <pointLight position={[0, 0, 1.5]} intensity={crack * 12} color="#fff0d0" distance={8} />
    </group>
  );
};

export const Meteors: React.FC = () => {
  const f = useCurrentFrame(); const ref = useRef<THREE.InstancedMesh>(null); const N = 40;
  const M = useMemo(() => { const r = rng(23); return Array.from({length: N}, () => ({t0: T.red + r() * (T.flash - T.red - 20), x: -40 + r() * 120, y: 30 + r() * 40, z: -60 - r() * 60, len: 4 + r() * 10})); }, []);
  const on = f >= T.red && f < T.flash;
  useLayoutEffect(() => {
    if (!on) return; const m = new THREE.Matrix4(); const dir = new THREE.Vector3(-.6, -.8, 0).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    M.forEach((s, i) => { const d = (f - s.t0) / 28; const vis = d >= 0 && d <= 1;
      const p = new THREE.Vector3(s.x, s.y, s.z).addScaledVector(dir, d * 60);
      m.compose(p, q, new THREE.Vector3(vis ? .12 : 0, vis ? s.len : 0, vis ? .12 : 0)); ref.current!.setMatrixAt(i, m); });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [f, on]);
  const geo = useMemo(() => new THREE.CylinderGeometry(.0, 1, 1, 6), []);
  return <instancedMesh ref={ref} args={[geo, undefined, N]} visible={on} frustumCulled={false}><meshBasicMaterial color={[6, 2.5, 1]} toneMapped={false} /></instancedMesh>;
};
