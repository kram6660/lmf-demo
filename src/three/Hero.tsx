import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import {T, lerp} from '../util';
import {mix, CHEST} from './common';

export type HeroAsset = {scene: THREE.Object3D; mixer: THREE.AnimationMixer};
export const prepHero = (gl: any): HeroAsset => {
  const s = gl.scene;
  s.traverse((o: any) => { if (o.isMesh) { o.material = new THREE.MeshStandardMaterial({color: '#0b0b0d', roughness: .55, metalness: .25}); o.frustumCulled = false; } });
  const mixer = new THREE.AnimationMixer(s); const idle = gl.animations.find((a: any) => a.name === 'Idle') || gl.animations[0];
  mixer.clipAction(idle).play(); return {scene: s, mixer};
};

export const Hero: React.FC<{asset: HeroAsset | null}> = ({asset}) => {
  const f = useCurrentFrame();
  if (asset) asset.mixer.setTime(f / 30);
  const {gold, red} = mix(f);
  const rim = new THREE.Color('#7fa8ff').lerp(new THREE.Color('#ffc65c'), gold).lerp(new THREE.Color('#ff4a2a'), red);
  const inject = lerp(f, [T.shatter + 25, T.shatter + 60, T.shatter + 95], [0, 1, .35]) * (f < T.flash ? 1 : 0);
  const tgt = useMemo(() => { const o = new THREE.Object3D(); o.position.set(0, 1, 0); return o; }, []);
  return (
    <group>
      {asset && <primitive object={asset.scene} />}
      <primitive object={tgt} />
      <spotLight position={[-2.2, 3.2, -3.5]} target={tgt} angle={.6} penumbra={.6} intensity={140} color={rim} distance={12} />
      <spotLight position={[2.4, 2.6, -3]} target={tgt} angle={.6} penumbra={.6} intensity={110} color={rim} distance={12} />
      <pointLight position={[CHEST.x, CHEST.y, CHEST.z - .25]} intensity={inject * 20} color="#ffb347" distance={4} />
      <mesh position={[CHEST.x, CHEST.y, CHEST.z - .2]} visible={inject > .01}>
        <sphereGeometry args={[.09 + inject * .05, 16, 16]} />
        <meshBasicMaterial color={[6 * inject, 3.6 * inject, 1.2 * inject]} toneMapped={false} />
      </mesh>
    </group>
  );
};
