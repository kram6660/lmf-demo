import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import tl from '../timeline.json';
export const Root: React.FC = () => (
  <Composition id="LMF" component={Main} durationInFrames={tl.frames} fps={tl.fps} width={1080} height={1920} />
);
