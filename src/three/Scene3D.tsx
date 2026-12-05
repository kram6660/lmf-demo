import React from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame} from 'remotion';
import {Post} from './Post';
import {Sky} from './Sky';
import {City, Ground} from './World';
import {Hero, HeroAsset} from './Hero';
import {Rain} from './Rain';
import {LifeRing, Shaft, Shards} from './Ring';
import {Mask, Meteors} from './Climax';
import {Rig} from './Rig';
import {mix} from './common';
import {T, lerp} from '../util';

export const Scene3D: React.FC<{hero: HeroAsset | null}> = ({hero}) => {
  const f = useCurrentFrame(); const {gold, red} = mix(f);
  const fog = new THREE.Color('#0a121d').lerp(new THREE.Color('#3a2408'), gold).lerp(new THREE.Color('#3a0806'), red);
  const ca = .0006 + lerp(f, [T.shatter, T.shatter + 3, T.shatter + 25], [0, .006, 0]) + lerp(f, [T.red, T.red + 3, T.red + 25], [0, .008, 0]) + lerp(f, [T.crack, T.crack + 3, T.crack + 20], [0, .005, 0]);
  return (
    <ThreeCanvas width={1080} height={1920} style={{position: 'absolute', inset: 0}}
      gl={{antialias: false, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, powerPreference: 'high-performance'}}
      camera={{fov: 50, position: [0, 1.5, 6]}} dpr={1}>
      <color attach="background" args={['#000']} />
      <fogExp2 attach="fog" args={[fog, .012]} />
      <Rig />
      <Sky />
      <ambientLight intensity={.08} color="#8aa0c0" />
      <directionalLight position={[10, 20, -40]} intensity={.35} color={red > .5 ? '#ff6040' : '#9ab6ff'} />
      <City />
      <Ground />
      <Hero asset={hero} />
      <Rain />
      <Shaft />
      <LifeRing />
      <Shards />
      <Meteors />
      <Mask />
      <Post ca={ca * 2.5} frame={f} />
    </ThreeCanvas>
  );
};
