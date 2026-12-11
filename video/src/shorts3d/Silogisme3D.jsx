import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import timing from '../shorts/timing.json';
import {C, SAFE, SAFE_W, SAFE_H, FPS, Header, font} from '../shorts/Short.jsx';

export const ID = 'S11-034';
export const totalFrames = () => Math.round(timing[ID].dur * FPS);

const SC = () => timing[ID].scenes;
const cue = (i, k) => SC()[i].cues[k];

export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const ease = (x) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const pop = (t, at, dur = 0.35) => { const x = clamp01((t - at) / dur); return x === 0 ? 0 : 1 + 0.25 * Math.sin(x * Math.PI) * (1 - x) - (1 - ease(x)) * 1; };

// ------------------------------------------------------------------ label (teks di dalam 3D)
const makeLabel = (text, {color = '#fff', bg = 'rgba(15,31,102,0.92)', w = 512, h = 128, size = 64} = {}) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  x.font = `800 ${size}px Montserrat, Arial, sans-serif`;
  const tw = x.measureText(text).width;
  if (tw > w * 0.86) size = Math.floor(size * (w * 0.86) / tw);
  if (bg) {
    x.fillStyle = bg;
    const r = 28;
    x.beginPath(); x.moveTo(r, 0); x.arcTo(w, 0, w, h, r); x.arcTo(w, h, 0, h, r); x.arcTo(0, h, 0, 0, r); x.arcTo(0, 0, w, 0, r); x.closePath(); x.fill();
  }
  x.fillStyle = color; x.font = `800 ${size}px Montserrat, Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, w / 2, h / 2 + 4);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
export const Label = ({text, pos, size = [3, 0.75], scale = 1, ...o}) => {
  const lw = o.w || Math.round(size[0] * 200), lh = o.h || Math.round(size[1] * 200);
  const map = useMemo(() => makeLabel(text, {...o, w: lw, h: lh, size: Math.round(lh * 0.55)}), [text]);
  return (
    <mesh position={pos} scale={scale}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map} transparent toneMapped={false} />
    </mesh>
  );
};

// ------------------------------------------------------------------ orang
export const Person = ({x, z, y = 0, color, badge = 0, card = 0, rotY = 0, bob = 0, shake = 0, cross = 0}) => (
  <group position={[x + shake, y + bob, z]} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.62, 0]}>
      <capsuleGeometry args={[0.3, 0.62, 4, 12]} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
    <mesh position={[0, 1.42, 0]}>
      <sphereGeometry args={[0.27, 20, 16]} />
      <meshStandardMaterial color="#ffd9b3" roughness={0.7} />
    </mesh>
    {[-0.1, 0.1].map((e) => (
      <mesh key={e} position={[e, 1.45, -0.24]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshBasicMaterial color="#1f2937" />
      </mesh>
    ))}
    {badge > 0 && (
      <mesh position={[0, 1.95, 0]} rotation={[Math.PI / 2, 0, 0]} scale={badge}>
        <torusGeometry args={[0.24, 0.06, 10, 24]} />
        <meshStandardMaterial color="#2dd4bf" emissive="#2dd4bf" emissiveIntensity={0.9} />
      </mesh>
    )}
    {card > 0 && (
      <group position={[0.5, 1.2, 0]} rotation={[0, 0.4, 0.15]} scale={card}>
        <mesh><boxGeometry args={[0.5, 0.32, 0.04]} /><meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.5} /></mesh>
        <mesh position={[0, 0.05, 0.025]}><boxGeometry args={[0.38, 0.05, 0.01]} /><meshBasicMaterial color="#ffffff" /></mesh>
        <mesh position={[-0.08, -0.06, 0.025]}><boxGeometry args={[0.2, 0.04, 0.01]} /><meshBasicMaterial color="#fff7d6" /></mesh>
      </group>
    )}
    {cross > 0 && (
      <group position={[0, 2.25, 0]} scale={cross}>
        <mesh rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.6, 0.12, 0.12]} /><meshBasicMaterial color="#f87171" /></mesh>
        <mesh rotation={[0, 0, -Math.PI / 4]}><boxGeometry args={[0.6, 0.12, 0.12]} /><meshBasicMaterial color="#f87171" /></mesh>
      </group>
    )}
  </group>
);

// ------------------------------------------------------------------ gerbang
const Gate = ({z, color, text, light = color, halfW = 4.7, topY = 2.7}) => (
  <group position={[0, 0, z]}>
    {[-halfW, halfW].map((px) => (
      <mesh key={px} position={[px, topY / 2, 0]}>
        <boxGeometry args={[0.28, topY, 0.28]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} />
      </mesh>
    ))}
    <mesh position={[0, topY, 0]}>
      <boxGeometry args={[halfW * 2 + 0.28, 0.26, 0.28]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} />
    </mesh>
    <mesh position={[0, topY - 0.34, 0.05]}>
      <boxGeometry args={[0.9, 0.3, 0.2]} />
      <meshStandardMaterial color={light} emissive={light} emissiveIntensity={1.2} />
    </mesh>
    <Label text={text} pos={[0, topY + 0.75, 0]} size={[2.6, 0.65]} color="#0f1f66" bg={'#ffffff'} />
  </group>
);

// ------------------------------------------------------------------ gedung
const Building = () => (
  <group position={[0, 0, -7]}>
    <mesh position={[0, 2, 0]}><boxGeometry args={[11, 4, 3]} /><meshStandardMaterial color="#4a6bd6" roughness={0.8} /></mesh>
    <mesh position={[0, 4.15, 0]}><boxGeometry args={[11.6, 0.3, 3.5]} /><meshStandardMaterial color="#2c43a3" /></mesh>
    <mesh position={[0, 1.2, 1.52]}><planeGeometry args={[1.8, 2.4]} /><meshStandardMaterial color="#0b1650" /></mesh>
    {[-4, -2.6, 2.6, 4].map((wx) => (
      <mesh key={wx} position={[wx, 2.6, 1.52]}><planeGeometry args={[0.9, 1]} /><meshStandardMaterial color="#fde68a" emissive="#fde68a" emissiveIntensity={0.6} /></mesh>
    ))}
    <Label text="RUANG KONSULTASI" pos={[0, 3.55, 1.56]} size={[4.4, 0.7]} color="#fff" bg="#0f1f66" />
  </group>
);

// ------------------------------------------------------------------ kotak himpunan
export const SetBox = ({w, h, d, z, color, grow, label, labelColor}) => {
  const geo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), []);
  if (grow <= 0) return null;
  return (
    <>
      <group position={[0, h / 2 * grow, z]} scale={[w * grow, h * grow, d * grow]}>
        <mesh><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color={color} transparent opacity={0.16} depthWrite={false} /></mesh>
        <lineSegments geometry={geo}><lineBasicMaterial color={color} /></lineSegments>
      </group>
      {label && <Label text={label} pos={[-w / 2 * grow + 0.55, h * grow + 0.4, z + d / 2 * grow]} size={[0.9, 0.7]} scale={grow} color={labelColor} bg="#0f1f66" />}
    </>
  );
};

// ------------------------------------------------------------------ dunia 3D
const NS = 5;
const STU_X = Array.from({length: NS}, (_, i) => -2.4 + 1.2 * i);
const GRAY_X = 3.7;

// waktu kejadian (detik, absolut)
const ev = () => {
  const s = SC();
  const T1 = s[1].start, T2 = s[2].start, T3 = s[3].start, T4 = s[4].start;
  const dep1 = STU_X.map((_, i) => T1 + 0.5 + 0.35 * i);          // jalan ke gerbang AKSES
  const blockAt = cue(2, 1);                                         // orang tanpa kartu ditahan
  const dep2 = STU_X.map((_, i) => cue(2, 2) + 0.1 + 0.4 * i);     // lewat gerbang kartu
  return {T1, T2, T3, T4, dep1, blockAt, dep2};
};
const WALK1 = 2.4, WALK2 = 3.2;

const World = ({t}) => {
  const e = ev();
  const s = SC();

  const people = STU_X.map((x, i) => {
    let z = 5.6, badge = 0, card = 0, bob = 0;
    const p1 = ease((t - e.dep1[i]) / WALK1);
    z = lerp(5.6, 2.3, p1);
    if (t > e.dep1[i] && p1 < 1) bob = Math.abs(Math.sin((t - e.dep1[i]) * 9)) * 0.1;
    badge = pop(t, e.dep1[i] + WALK1 * 0.55);
    const p2 = ease((t - e.dep2[i]) / WALK2);
    if (t >= e.dep2[i]) {
      z = lerp(2.3, -3.0, p2);
      if (p2 < 1) bob = Math.abs(Math.sin((t - e.dep2[i]) * 9)) * 0.1;
      card = pop(t, e.dep2[i] + WALK2 * 0.4);
    }
    // loncat riang di adegan terakhir
    if (t >= e.T4) bob = Math.max(0, Math.sin((t - e.T4) * 6 + i * 0.9)) * 0.28 * clamp01((t - e.T4) / 0.5);
    const rotY = Math.PI * ease((t - e.T3) / 0.7);
    return {x, z, badge, card, bob, rotY};
  });

  // orang tanpa kartu (abu-abu, punya akses)
  const gb = e.blockAt;
  let gz = 2.3, gShake = 0, gCross = 0, gBob = 0;
  if (t >= gb - 1.2) {
    const a = ease((t - (gb - 1.2)) / 1.2);
    const back = ease((t - (gb + 0.7)) / 0.9);
    gz = lerp(2.3, 0.7, a) + lerp(0, 1.9, back);
    if (t < gb + 0.7 && t > gb - 1.2) gBob = Math.abs(Math.sin((t - gb) * 9)) * 0.1;
    if (t >= gb && t < gb + 1.1) gShake = Math.sin((t - gb) * 40) * 0.07;
    gCross = pop(t, gb + 0.05) * (1 - clamp01((t - (gb + 2.8)) / 0.3));
  }

  // lampu gerbang
  let light = '#fbbf24';
  if (t >= gb && t < gb + 1.4) light = '#f87171';
  e.dep2.forEach((d) => { const m = d + WALK2 * 0.45; if (t >= m && t < m + 0.5) light = '#2dd4bf'; });

  // kotak himpunan (adegan 3)
  const g = (k) => ease((t - cue(3, k)) / 0.8);
  const gp = g(1) , gq = g(2), gr = g(3) ;
  // dari sudut pandang narasi: p -> q -> r dibentuk bertahap
  const boxes = {p: ease((t - (cue(3, 1) - 0.3)) / 0.8), q: ease((t - (cue(3, 2) - 0.3)) / 0.8), r: ease((t - (cue(3, 3) - 0.3)) / 0.8)};

  const checkS = pop(t, cue(4, 1), 0.5);

  // kamera
  const kf = [
    [0, [0.0, 8.8, 13.8], [0, 0.6, 0.5]],
    [e.T1, [-1.5, 8.2, 12.8], [0, 0.8, 1.5]],
    [e.T2, [1.2, 7.8, 11.4], [0, 0.8, 0.2]],
    [e.T3, [0.0, 8.0, 10.0], [0, 1.2, -2.6]],
    [e.T3 + 1.2, [0.0, 7.6, 9.8], [0, 1.4, -3.0]],
    [e.T4, [2.0, 7.0, 10.0], [0, 2.0, -3.0]],
    [timing[ID].dur, [-2.0, 6.6, 10.0], [0, 2.1, -3.0]],
  ];
  const times = kf.map((k) => k[0]);
  const cp = [0, 1, 2].map((a) => interpolate(t, times, kf.map((k) => k[1][a]), {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const cl = [0, 1, 2].map((a) => interpolate(t, times, kf.map((k) => k[2][a]), {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));

  return (
    <>
      <Cam pos={cp} look={cl} />
      <ambientLight intensity={1.35} />
      <directionalLight position={[6, 12, 8]} intensity={2.1} />
      <directionalLight position={[-6, 6, -4]} intensity={0.6} color="#9db4ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -1]}>
        <planeGeometry args={[60, 40]} />
        <meshStandardMaterial color="#1c3a9e" roughness={1} />
      </mesh>
      <gridHelper args={[40, 40, '#4f74e8', '#2a4cb8']} position={[0, 0.005, -1]} />
      <Building />
      <group position={[0, -5 * ease((t - e.T3) / 0.7), 0]}>
        <Gate z={3.9} color="#2dd4bf" text="AKSES" />
        <Gate z={0} color="#fbbf24" text="CEK KARTU" light={light} />
      </group>
      {people.map((p, i) => <Person key={i} x={p.x} z={p.z} color="#38bdf8" badge={p.badge} card={p.card} bob={p.bob} rotY={p.rotY} />)}
      <Person x={GRAY_X} z={gz} color="#9ca3af" badge={1} bob={gBob} shake={gShake} cross={gCross} rotY={Math.PI * ease((t - e.T3) / 0.7)} />
      <SetBox w={6.6} h={2.1} d={1.7} z={-3.0} color="#38bdf8" grow={boxes.p} label="p" labelColor="#38bdf8" />
      <SetBox w={8.2} h={3.0} d={3.4} z={-3.0} color="#2dd4bf" grow={boxes.q} label="q" labelColor="#2dd4bf" />
      <SetBox w={9.6} h={3.9} d={4.6} z={-3.0} color="#fbbf24" grow={boxes.r} label="r" labelColor="#fbbf24" />
      {checkS > 0 && (
        <group position={[0, 4.7, -3.0]} scale={checkS * 0.9}>
          <mesh position={[-0.3, -0.15, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.2, 0.7, 0.2]} /><meshStandardMaterial color="#2dd4bf" emissive="#2dd4bf" emissiveIntensity={0.8} /></mesh>
          <mesh position={[0.25, 0.1, 0]} rotation={[0, 0, -Math.PI / 4]}><boxGeometry args={[0.2, 1.3, 0.2]} /><meshStandardMaterial color="#2dd4bf" emissive="#2dd4bf" emissiveIntensity={0.8} /></mesh>
        </group>
      )}
    </>
  );
};

import {useThree} from '@react-three/fiber';
export const Cam = ({pos, look}) => {
  const {camera} = useThree();
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(look[0], look[1], look[2]);
  camera.updateProjectionMatrix();
  return null;
};

// ------------------------------------------------------------------ lapisan 2D
const useRev = (at) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - Math.round(at * fps), fps, config: {damping: 200}, durationInFrames: 14});
};
export const Rv = ({at, children, style}) => {
  const p = useRev(at);
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * 20}px)`, ...style}}>{children}</div>;
};
export const Chip = ({color, letter, children}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 16, background: C.card, border: `3px solid ${color}`, borderRadius: 24, padding: '14px 22px', fontSize: 29, fontWeight: 700, lineHeight: 1.2}}>
    {letter && <span style={{background: color, color: '#0f1f66', borderRadius: 14, minWidth: 52, padding: '0 10px', height: 52, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 34, flex: 'none'}}>{letter}</span>}
    <span>{children}</span>
  </div>
);
export const Formula = ({children, color = C.gold, size = 54}) => (
  <div style={{background: 'rgba(15,31,102,0.55)', border: `4px solid ${color}`, borderRadius: 28, padding: '16px 26px', fontSize: size, fontWeight: 800, textAlign: 'center', color}}>{children}</div>
);
export const P = ({c, children}) => <span style={{color: c, fontWeight: 800}}>{children}</span>;
const PQ = ({a, b}) => (
  <>Semua <P c="#38bdf8">{a}</P> <span style={{color: C.soft}}>→</span> <P c={b === 'q' ? '#2dd4bf' : '#fbbf24'}>{b}</P></>
);

const Overlay = ({i}) => {
  const titles = ['Pembahasan Silogisme', 'Premis 1', 'Premis 2', 'Gabungkan Premis', 'Kesimpulan'];
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Rv at={0} style={{position: 'absolute', left: 0, top: 0, width: '100%'}}>
        {i === 0 && (
          <div style={{display: 'flex', gap: 14, alignItems: 'center', marginBottom: 6}}>
            <span style={{background: C.card, padding: '4px 16px', borderRadius: 12, fontSize: 26, fontWeight: 700}}>TIU</span>
            <span style={{fontSize: 26, color: C.soft}}>Paket 11 · Nomor 34</span>
          </div>
        )}
        <div style={{fontSize: 56, fontWeight: 800, lineHeight: 1.1}}>{i === 0 ? <>Pembahasan <span style={{color: C.gold}}>Silogisme</span></> : titles[i]}</div>
      </Rv>
      <div style={{position: 'absolute', left: 0, bottom: 0, width: '100%', display: 'flex', flexDirection: 'column', gap: 14}}>
        {i === 0 && (
          <>
            <Rv at={0}><div /></Rv>
            <CueRv k={1}><Chip color="#2dd4bf" letter="1">Semua mahasiswa bimbingan skripsi mendapat akses ruang konsultasi.</Chip></CueRv>
            <CueRv k={2}><Chip color="#fbbf24" letter="2">Tidak ada pemegang akses yang masuk tanpa kartu identitas resmi.</Chip></CueRv>
            <CueRv k={3}><Formula color={C.sky} size={44}>Kesimpulan …?</Formula></CueRv>
          </>
        )}
        {i === 1 && (
          <>
            <CueRv k={1}><Chip color="#38bdf8" letter="p">Mahasiswa bimbingan skripsi</Chip></CueRv>
            <CueRv k={2}><Chip color="#2dd4bf" letter="q">Pemegang akses ruang konsultasi</Chip></CueRv>
            <CueRv k={3}><Formula color="#2dd4bf"><PQ a="p" b="q" /></Formula></CueRv>
          </>
        )}
        {i === 2 && (
          <>
            <CueRv k={1}><Chip color="#f87171" letter="✕">Masuk tanpa kartu → tidak boleh</Chip></CueRv>
            <CueRv k={2}><Chip color="#fbbf24" letter="r">Masuk dengan kartu identitas resmi</Chip></CueRv>
            <CueRv k={3}><Formula color="#fbbf24"><PQ a="q" b="r" /></Formula></CueRv>
          </>
        )}
        {i === 3 && (
          <>
            <CueRv k={1}><Formula color="#2dd4bf" size={42}><PQ a="p" b="q" /></Formula></CueRv>
            <CueRv k={2}><Formula color="#fbbf24" size={42}><PQ a="q" b="r" /></Formula></CueRv>
            <CueRv k={3}><Formula color="#ffffff" size={48}>∴ <PQ a="p" b="r" /></Formula></CueRv>
          </>
        )}
        {i === 4 && (
          <>
            <CueRv k={1}><Chip color="#38bdf8">Semua mahasiswa bimbingan skripsi tidak mungkin masuk tanpa kartu identitas resmi.</Chip></CueRv>
            <CueRv k={2}><div style={{background: '#2dd4bf', color: '#0f1f66', borderRadius: 30, padding: '20px 26px', fontSize: 56, fontWeight: 800, textAlign: 'center'}}>Jawaban: D ✓</div></CueRv>
          </>
        )}
      </div>
    </div>
  );
};

export const CueCtxLocal = React.createContext([0]);
export const CueRv = ({k, children}) => {
  const cues = React.useContext(CueCtxLocal);
  return <Rv at={cues[k] ?? 0}>{children}</Rv>;
};

// ------------------------------------------------------------------ efek suara
const SFX = () => {
  const e = ev();
  const s = SC();
  const list = [];
  const add = (t, f, v = 0.4) => list.push({t, f, v});
  s.forEach((sc, i) => add(sc.start + 0.02, 'whoosh', 0.35));
  s.forEach((sc, i) => sc.cues.slice(1).forEach((c) => add(c, 'pop', 0.3)));
  e.dep1.forEach((d) => add(d + WALK1 * 0.55, 'ding', 0.28));
  add(e.blockAt, 'buzz', 0.32);
  e.dep2.forEach((d) => { add(d + WALK2 * 0.4, 'beep', 0.3); });
  [1, 2, 3].forEach((k) => add(cue(3, k) - 0.3, 'thud', 0.45));
  add(cue(4, 1), 'chime', 0.35);
  return (
    <>
      {list.map((x, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(x.t * FPS))} layout="none">
          <Audio src={staticFile(`sfx/${x.f}.wav`)} volume={x.v} />
        </Sequence>
      ))}
    </>
  );
};

// ------------------------------------------------------------------ komposisi
export const CANVAS_W = SAFE_W;      // 740
export const CANVAS_H = 620;

const Frame3D = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <ThreeCanvas width={CANVAS_W} height={CANVAS_H} camera={{fov: 38, position: [0, 5.6, 11.5], near: 0.1, far: 100}} style={{borderRadius: 32}}>
      <World t={t} />
    </ThreeCanvas>
  );
};

export const Silogisme3D = ({guides}) => {
  const t = timing[ID];
  return (
    <AbsoluteFill style={{...font, color: C.text, background: 'linear-gradient(180deg, #0f1f66 0%, #1a3a9c 60%, #2551c4 100%)'}}>
      <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top, width: SAFE_W, height: SAFE_H, display: 'flex', flexDirection: 'column', gap: 10}}>
        <Header id={ID} />
        <div style={{position: 'relative', flex: 1}}>
          {/* judul + panel bawah per adegan */}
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
            <Frame3D />
          </div>
        </div>
      </div>
      <Audio src={staticFile(`shorts/${ID}.mp3`)} />
      <SFX />
    </AbsoluteFill>
  );
};
