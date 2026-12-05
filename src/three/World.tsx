import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {rng} from '../util';
import {mix} from './common';

const windowTex = () => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d')!;
  g.fillStyle = '#000'; g.fillRect(0, 0, 128, 256); const r = rng(5);
  for (let y = 6; y < 250; y += 12) for (let x = 6; x < 124; x += 10) if (r() < .16) {
    const k = .5 + r() * .5; g.fillStyle = `rgba(255,${200 + r() * 40 | 0},${120 + r() * 60 | 0},${k})`; g.fillRect(x, y, 5, 7); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};

export const City: React.FC = () => {
  const f = useCurrentFrame();
  const ref = useRef<THREE.InstancedMesh>(null);
  const N = 420;
  const {mat, geo} = useMemo(() => {
    const tex = windowTex(); tex.repeat.set(2, 4);
    return {mat: new THREE.MeshStandardMaterial({color: '#05070b', roughness: .8, metalness: .3, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 1.6}),
      geo: new THREE.BoxGeometry(1, 1, 1)};
  }, []);
  useLayoutEffect(() => {
    const r = rng(11); const m = new THREE.Matrix4(); const q = new THREE.Quaternion();
    for (let i = 0; i < N; i++) {
      const row = i % 3; const z = -70 - row * 45 - r() * 20; const x = (r() - .5) * (160 + row * 120);
      const h = 3 + Math.pow(r(), 2.5) * (10 + row * 16); const w = 4 + r() * 8, d = 4 + r() * 8;
      m.compose(new THREE.Vector3(x, h / 2 - .5, z), q, new THREE.Vector3(w, h, d)); ref.current!.setMatrixAt(i, m);
    }
    ref.current!.instanceMatrix.needsUpdate = true;
  }, []);
  const {red} = mix(f);
  mat.emissive.set(red > .5 ? '#ff8a60' : '#ffffff');
  return <instancedMesh ref={ref} args={[geo, mat, N]} />;
};

export const Ground: React.FC = () => {
  const refl = useMemo(() => {
    const r = new Reflector(new THREE.PlaneGeometry(400, 200), {textureWidth: 1024, textureHeight: 1024, color: new THREE.Color('#5a6878'), clipBias: .003});
    r.rotation.x = -Math.PI / 2; r.position.set(0, -0.62, -102); return r;
  }, []);
  return (<>
    <primitive object={refl} />
    {/* rain-wet ripple film on the river */}
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.6, -102]}>
      <planeGeometry args={[400, 200]} />
      <meshStandardMaterial color="#03060a" transparent opacity={.45} roughness={.35} metalness={.6} />
    </mesh>
    {/* embankment where he stands */}
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, 4]}>
      <planeGeometry args={[60, 12]} />
      <meshStandardMaterial color="#0a0c10" roughness={.25} metalness={.7} />
    </mesh>
    {/* railing */}
    <mesh position={[0, 1.05, -1.9]}><boxGeometry args={[60, .05, .05]} /><meshStandardMaterial color="#20262e" metalness={.9} roughness={.3} /></mesh>
    {Array.from({length: 31}).map((_, i) => (
      <mesh key={i} position={[-30 + i * 2, .52, -1.9]}><boxGeometry args={[.05, 1.05, .05]} /><meshStandardMaterial color="#20262e" metalness={.9} roughness={.3} /></mesh>))}
    <mesh position={[0, -.3, -2]}><boxGeometry args={[60, .6, .2]} /><meshStandardMaterial color="#0b0d11" roughness={.9} /></mesh>
  </>);
};
