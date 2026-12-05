import '@fontsource/noto-sans-sc/400.css';
import '@fontsource/noto-sans-sc/700.css';
import '@fontsource/noto-serif-sc/900.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, useCurrentFrame, delayRender, continueRender, Easing} from 'remotion';
import tl from '../timeline.json';
import {ShaderBG} from './ShaderBG';
import {City, Hero} from './City';
import {FX} from './FX';
import {Ring, Mask} from './Ring';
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
  // camera: slow push-in, ritual lean-in, climax punch
  const zoom = lerp(f, [0, T.freeze], [1, 1.1]) + lerp(f, [T.freeze, T.freeze + 40, T.unfreeze], [0, .06, .06]) - lerp(f, [T.unfreeze, T.red], [0, .06])
    + lerp(f, [T.red, T.red + 8, T.red + 40], [0, .08, .02], Easing.out(Easing.quad));
  const sh = shake(f);
  const ty = lerp(f, [0, T.freeze], [0, -40]);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${sh.x}px,${sh.y + ty}px) scale(${zoom})`, transformOrigin: '50% 60%'}}>
        <ShaderBG />
        <City />
        <Hero />
        <FX />
        <Ring />
        <Mask />
      </AbsoluteFill>
      <Hook />
      <Tags />
      <Bubbles />
      <Subs />
      <Title />
    </AbsoluteFill>
  );
};
