import React from 'react';
import {Composition} from 'remotion';
import {Video, TOTAL_FRAMES, FPS} from './Video.jsx';
import {VideoV2, TOTAL_FRAMES as TF2, FPS as FPS2} from './VideoV2.jsx';
import {Short, totalFrames, FPS as SFPS, W, H} from './shorts/Short.jsx';
import {SOAL} from './shorts/data.jsx';
import timing from './shorts/timing.json';
import {Silogisme3D, totalFrames as tf3d} from './shorts3d/Silogisme3D.jsx';
import {Library3D, totalFrames as tfLib} from './shorts3d/Library3D.jsx';
import {Museum3D, totalFrames as tfMus} from './shorts3d/Museum3D.jsx';

const ShortById = ({id, guides}) => <Short q={SOAL.find((q) => q.id === id)} guides={guides} />;

export const Root = () => (
  <>
    <Composition id="Paket10No37" component={Video} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="Paket10No37Wanita" component={VideoV2} durationInFrames={TF2} fps={FPS2} width={1080} height={1920} />
    {SOAL.filter((q) => timing[q.id]).map((q) => (
      <Composition key={q.id} id={`Short-${q.id}`} component={ShortById} durationInFrames={totalFrames(q.id)} fps={SFPS} width={W} height={H} defaultProps={{id: q.id, guides: false}} />
    ))}
    {timing['S11-034'] && <Composition id="Short3D-S11-034" component={Silogisme3D} durationInFrames={tf3d()} fps={SFPS} width={W} height={H} defaultProps={{guides: false}} />}
    {timing['S11-036'] && <Composition id="Short3D-S11-036" component={Library3D} durationInFrames={tfLib()} fps={SFPS} width={W} height={H} />}
    {timing['S11-035'] && <Composition id="Short3D-S11-035" component={Museum3D} durationInFrames={tfMus()} fps={SFPS} width={W} height={H} />}
  </>
);
