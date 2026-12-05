import '@fontsource/noto-sans-sc/400.css';
import '@fontsource/noto-sans-sc/700.css';
import '@fontsource/noto-serif-sc/900.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, useCurrentFrame, delayRender, continueRender, Easing} from 'remotion';
import tl from '../timeline.json';
import {Scene3D} from './three/Scene3D';
import {prepHero, HeroAsset} from './three/Hero';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {staticFile} from 'remotion';
import {Tags, Hook, Subs, Bubbles, Title} from './Text';
import {T, lerp, shake} from './util';

const ALL = tl.lines.map(l => l.text).join('') + '《龙族》·路明非雨夜江边交易故乡尼伯龙根衰仔×魔鬼四次交易剩余生命人物志他救下了所有人却留不住任何一个。—0123456789/契約以命換命四分之一龍LIFEDEBT';

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([
      document.fonts.load('400 40px "Noto Sans SC"', ALL), document.fonts.load('700 40px "Noto Sans SC"', ALL),
      document.fonts.load('900 40px "Noto Serif SC"', ALL)]).then(() => document.fonts.ready).then(() => continueRender(h));
  }, [h]);
  const [hero, setHero] = useState<HeroAsset | null>(null); const [dbg, setDbg] = useState('pending');
  const [hh] = useState(() => delayRender('hero glb'));
  useEffect(() => { new GLTFLoader().load(staticFile('Soldier.glb'), g => { try { setHero(prepHero(g)); setDbg('ok ' + g.animations.length); } catch (e) { setDbg('prep ' + String(e)); } continueRender(hh); }, undefined, (e) => { setDbg('ERR ' + String(e)); continueRender(hh); }); }, [hh]);
  // camera: slow push-in, ritual lean-in, climax punch
  const zoom = lerp(f, [0, T.freeze], [1, 1.1]) + lerp(f, [T.freeze, T.freeze + 40, T.unfreeze], [0, .06, .06]) - lerp(f, [T.unfreeze, T.red], [0, .06])
    + lerp(f, [T.red, T.red + 8, T.red + 40], [0, .08, .02], Easing.out(Easing.quad));
  const sh = shake(f);
  const ty = lerp(f, [0, T.freeze], [0, -40]);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {hero && <Scene3D hero={hero} />}
      <AbsoluteFill style={{background: '#fff', opacity: lerp(f, [T.flash - 3, T.flash, T.title + 6], [0, 1, 0]) + lerp(f, [T.red - 2, T.red, T.red + 7], [0, .85, 0])}} />
      <Hook />
      <Tags />
      <Bubbles />
      <Subs />
      <Title />
    </AbsoluteFill>
  );
};
