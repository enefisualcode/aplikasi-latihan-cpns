import React from 'react';
import {Composition} from 'remotion';
import {Video, TOTAL_FRAMES, FPS} from './Video.jsx';

export const Root = () => (
  <Composition
    id="Paket10No37"
    component={Video}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={1920}
    height={1080}
  />
);
