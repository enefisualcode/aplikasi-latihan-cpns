import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import timing from '../shorts/timing.json';
import {C, SAFE, SAFE_W, SAFE_H, FPS, Header, font} from '../shorts/Short.jsx';
import {CueCtxLocal} from './Silogisme3D.jsx';

export const CANVAS_W = SAFE_W;
export const CANVAS_H = 620;
export const frames = (id) => Math.round(timing[id].dur * FPS);
export const interp = (t, kf, a) => {
  // kf: [[waktu, [x,y,z], [x,y,z]], ...] -> posisi/arah kamera, interpolasi mulus
  let i = 0;
  while (i < kf.length - 2 && t > kf[i + 1][0]) i++;
  const [t0, ...r0] = kf[i], [t1, ...r1] = kf[i + 1];
  const u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))), s = u * u * (3 - 2 * u);
  return r0[a].map((v, k) => v + (r1[a][k] - v) * s);
};

export const SfxLayer = ({list}) => (
  <>
    {list.map((x, i) => (
      <Sequence key={i} from={Math.max(0, Math.round(x.t * FPS))} layout="none">
        <Audio src={staticFile(`sfx/${x.f}.wav`)} volume={x.v ?? 0.3} />
      </Sequence>
    ))}
  </>
);

const Frame3D = ({World, id}) => {
  const t = useCurrentFrame() / FPS;
  return (
    <ThreeCanvas width={CANVAS_W} height={CANVAS_H} camera={{fov: 38, position: [0, 8.8, 13.8], near: 0.1, far: 100}}>
      <World t={t} id={id} />
    </ThreeCanvas>
  );
};

export const Video3D = ({id, World, Overlay, sfx}) => {
  const t = timing[id];
  return (
    <AbsoluteFill style={{...font, color: C.text, background: 'linear-gradient(180deg, #0f1f66 0%, #1a3a9c 60%, #2551c4 100%)'}}>
      <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top, width: SAFE_W, height: SAFE_H, display: 'flex', flexDirection: 'column', gap: 10}}>
        <Header id={id} />
        <div style={{position: 'relative', flex: 1}}>
          {t.scenes.map((s, i) => {
            const end = i + 1 < t.scenes.length ? t.scenes[i + 1].start : t.dur;
            const from = Math.round(s.start * FPS);
            const cues = s.cues.map((c) => Math.max(0, c - s.start));
            return (
              <Sequence key={i} from={from} durationInFrames={Math.round(end * FPS) - from} layout="none">
                <CueCtxLocal.Provider value={cues}><Overlay i={i} /></CueCtxLocal.Provider>
              </Sequence>
            );
          })}
          <div style={{position: 'absolute', left: 0, top: 132, width: CANVAS_W, height: CANVAS_H, borderRadius: 32, overflow: 'hidden', border: '3px solid rgba(255,255,255,0.22)', background: 'linear-gradient(180deg,#2b4bb8,#1a3a9c)'}}>
            <Frame3D World={World} id={id} />
          </div>
        </div>
      </div>
      <Audio src={staticFile(`shorts/${id}.mp3`)} />
      <SfxLayer list={sfx(t.scenes, t.dur)} />
    </AbsoluteFill>
  );
};

export const Scene = ({t, children}) => children;
export const Ground = () => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -1]}>
      <planeGeometry args={[60, 40]} />
      <meshStandardMaterial color="#1c3a9e" roughness={1} />
    </mesh>
    <gridHelper args={[40, 40, '#4f74e8', '#2a4cb8']} position={[0, 0.005, -1]} />
    <ambientLight intensity={1.35} />
    <directionalLight position={[6, 12, 8]} intensity={2.1} />
    <directionalLight position={[-6, 6, -4]} intensity={0.6} color="#9db4ff" />
  </>
);
export const Title = ({children, sub}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: '100%'}}>
    {sub}
    <div style={{fontSize: 56, fontWeight: 800, lineHeight: 1.1}}>{children}</div>
  </div>
);
export const Check = ({s, pos}) => s > 0 ? (
  <group position={pos} scale={s * 0.9}>
    <mesh position={[-0.3, -0.15, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.2, 0.7, 0.2]} /><meshStandardMaterial color="#2dd4bf" emissive="#2dd4bf" emissiveIntensity={0.8} /></mesh>
    <mesh position={[0.25, 0.1, 0]} rotation={[0, 0, -Math.PI / 4]}><boxGeometry args={[0.2, 1.3, 0.2]} /><meshStandardMaterial color="#2dd4bf" emissive="#2dd4bf" emissiveIntensity={0.8} /></mesh>
  </group>
) : null;
export const Cross = ({s, pos}) => s > 0 ? (
  <group position={pos} scale={s}>
    <mesh rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.8, 0.16, 0.16]} /><meshBasicMaterial color="#f87171" /></mesh>
    <mesh rotation={[0, 0, -Math.PI / 4]}><boxGeometry args={[0.8, 0.16, 0.16]} /><meshBasicMaterial color="#f87171" /></mesh>
  </group>
) : null;
