import React from 'react';
import {Composition} from 'remotion';
import {Video, TOTAL_FRAMES, FPS} from './Video.jsx';
import {VideoV2, TOTAL_FRAMES as TF2, FPS as FPS2} from './VideoV2.jsx';

export const Root = () => (
  <>
  <Composition
    id="Paket10No37"
    component={Video}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={1920}
    height={1080}
  />
  <Composition id="Paket10No37Wanita" component={VideoV2} durationInFrames={TF2} fps={FPS2} width={1080} height={1920} />
  </>
);
