import React from 'react';
import timing from '../shorts/timing.json';
import {C} from '../shorts/Short.jsx';
import {ease, clamp01, lerp, pop, Label, SetBox, Cam, Rv, Chip, Formula, CueRv} from './Silogisme3D.jsx';
import {Video3D, Ground, Title, Check, Cross, interp, frames} from './Shell3D.jsx';

export const ID = 'S11-036';
export const totalFrames = () => frames(ID);
const BLUE = '#38bdf8', GREEN = '#2dd4bf', GOLD = '#fbbf24', GRAY = '#fb923c';
const cue = (i, k) => timing[ID].scenes[i].cues[k];

const Book = ({x, z, color, at, t, glow = 0, hop = 0}) => {
  const p = clamp01((t - at) / 0.55);
  if (t < at) return null;
  const fall = 1 - ease(p);
  const y = 0.42 + fall * 6 + hop;
  return (
    <group position={[x, y, z]} rotation={[0, 0, fall * 0.6]}>
      <mesh><boxGeometry args={[0.5, 0.84, 0.62]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow * 0.9} roughness={0.6} /></mesh>
      <mesh position={[0, 0.1, -0.32]}><boxGeometry args={[0.38, 0.1, 0.02]} /><meshBasicMaterial color="#ffffff" /></mesh>
      <mesh position={[0, -0.12, -0.32]}><boxGeometry args={[0.38, 0.05, 0.02]} /><meshBasicMaterial color="#ffffffaa" /></mesh>
    </group>
  );
};

const BLUE_X = [-1.9, -0.95, 0, 0.95, 1.9];
const OTHER_X = [-3.0, 3.0];
const Z = -1;

const World = ({t}) => {
  const s = timing[ID].scenes;
  const T = s.map((x) => x.start);
  const dur = timing[ID].dur;
  const boxes = {S: ease((t - (cue(1, 1) - 0.3)) / 0.8), K: ease((t - (cue(1, 2) - 0.3)) / 0.8), I: ease((t - (cue(1, 3) - 0.3)) / 0.8)};
  // pulsa pada adegan 3 (kesimpulan 2)
  const glow = (t > cue(2, 1) && t < cue(2, 3) + 1.2) ? 0.5 + 0.5 * Math.sin((t - cue(2, 1)) * 6) : 0;
  const hopBlue = (i) => (t >= T[4] ? Math.max(0, Math.sin((t - T[4]) * 6 + i * 0.9)) * 0.3 * clamp01((t - T[4]) / 0.5) : 0);
  const hopOther = (i) => (t >= cue(3, 2) && t < cue(3, 3) + 1.5 ? Math.max(0, Math.sin((t - cue(3, 2)) * 7 + i)) * 0.35 : 0);
  const kf = [
    [0, [0, 8.6, 12.0], [0, 1.0, -1]], [T[1], [0, 8.0, 11.5], [0, 1.0, -1]], [T[2], [0, 7.4, 11.0], [0, 1.1, -1]],
    [T[3], [1.2, 7.4, 11.0], [0, 1.2, -1]], [T[4], [-1.2, 7.2, 11.0], [0, 1.4, -1]], [dur, [1.2, 7.0, 11.0], [0, 1.6, -1]],
  ];
  const cp = interp(t, kf, 0), cl = interp(t, kf, 1);
  return (
    <>
      <Cam pos={cp} look={cl} />
      <Ground />
      <SetBox w={5.0} h={1.8} d={2.4} z={Z} color={BLUE} grow={boxes.S} label="S" labelColor={BLUE} />
      <SetBox w={7.0} h={2.7} d={3.2} z={Z} color={GREEN} grow={boxes.K} label="K" labelColor={GREEN} />
      <SetBox w={9.0} h={3.6} d={4.0} z={Z} color={GOLD} grow={boxes.I} label="I" labelColor={GOLD} />
      {BLUE_X.map((x, i) => <Book key={i} x={x} z={Z} color={BLUE} at={cue(0, 1) + 0.12 * i} t={t} glow={glow} hop={hopBlue(i)} />)}
      {OTHER_X.map((x, i) => <Book key={i} x={x} z={Z} color={GRAY} at={cue(0, 3) + 0.15 * i} t={t} glow={t > cue(3, 2) && t < cue(3, 3) + 1.5 ? 0.6 : 0} hop={hopOther(i)} />)}
      <Check s={pop(t, cue(2, 3), 0.5) * (t < T[3] ? 1 : 0)} pos={[0, 5.1, Z]} />
      {t < T[4] && <Cross s={pop(t, cue(3, 3), 0.4) * (t >= T[3] ? 1 : 0)} pos={[0, 5.1, Z]} />}
      <Check s={pop(t, cue(4, 2), 0.5)} pos={[0, 5.1, Z]} />
    </>
  );
};

const P = ({c, children}) => <span style={{color: c, fontWeight: 800}}>{children}</span>;
const Arrow = ({a, ca, b, cb, pre = 'Semua'}) => <>{pre} <P c={ca}>{a}</P> <span style={{color: C.soft}}>→</span> <P c={cb}>{b}</P></>;

const Overlay = ({i}) => {
  const titles = ['Pembahasan Silogisme', 'Susun Himpunan', 'Kesimpulan (2)', 'Kesimpulan (1)', 'Kesimpulan'];
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Rv at={0}>
        <Title sub={i === 0 && (
          <div style={{display: 'flex', gap: 14, alignItems: 'center', marginBottom: 6}}>
            <span style={{background: C.card, padding: '4px 16px', borderRadius: 12, fontSize: 26, fontWeight: 700}}>TIU</span>
            <span style={{fontSize: 26, color: C.soft}}>Paket 11 · Nomor 36</span>
          </div>)}>
          {i === 0 ? <>Pembahasan <span style={{color: C.gold}}>Silogisme</span></> : titles[i]}
        </Title>
      </Rv>
      <div style={{position: 'absolute', left: 0, bottom: 0, width: '100%', display: 'flex', flexDirection: 'column', gap: 12}}>
        {i === 0 && (<>
          <CueRv k={1}><Chip color={GREEN} letter="1">Semua buku sumbangan dicatat dalam katalog digital.</Chip></CueRv>
          <CueRv k={2}><Chip color={GOLD} letter="2">Semua buku di katalog memiliki kode inventaris.</Chip></CueRv>
          <CueRv k={3}><Formula color={C.sky} size={40}>Nilai kedua kesimpulan</Formula></CueRv>
        </>)}
        {i === 1 && (<>
          <CueRv k={1}><Chip color={BLUE} letter="S">Buku sumbangan warga</Chip></CueRv>
          <CueRv k={2}><Chip color={GREEN} letter="K">Buku di katalog digital</Chip></CueRv>
          <CueRv k={3}><Chip color={GOLD} letter="I">Buku berkode inventaris</Chip></CueRv>
        </>)}
        {i === 2 && (<>
          <CueRv k={1}><Formula color={GREEN} size={40}>Semua S memiliki kode I</Formula></CueRv>
          <CueRv k={2}><Formula color={BLUE} size={44}><Arrow a="S" ca={BLUE} b="K" cb={GREEN} /></Formula></CueRv>
          <CueRv k={3}><Formula color={GOLD} size={44}><Arrow a="K" ca={GREEN} b="I" cb={GOLD} /> ⇒ pasti benar ✓</Formula></CueRv>
        </>)}
        {i === 3 && (<>
          <CueRv k={1}><Formula color="#f87171" size={40}>Semua I adalah S ?</Formula></CueRv>
          <CueRv k={2}><Chip color={GRAY}>Ada buku lain di I (misal: dibeli)</Chip></CueRv>
          <CueRv k={3}><Formula color="#f87171" size={42}>Belum tentu benar ✕</Formula></CueRv>
        </>)}
        {i === 4 && (<>
          <CueRv k={1}><Chip color={BLUE}>Hanya kesimpulan (2) yang pasti benar.</Chip></CueRv>
          <CueRv k={2}><div style={{background: GREEN, color: '#0f1f66', borderRadius: 30, padding: '20px 26px', fontSize: 56, fontWeight: 800, textAlign: 'center'}}>Jawaban: B ✓</div></CueRv>
        </>)}
      </div>
    </div>
  );
};

const sfx = (s) => {
  const l = [];
  const add = (t, f, v = 0.35) => l.push({t, f, v});
  s.forEach((sc) => add(sc.start + 0.02, 'whoosh', 0.35));
  s.forEach((sc) => sc.cues.slice(1).forEach((c) => add(c, 'pop', 0.28)));
  BLUE_X.forEach((_, i) => add(cue(0, 1) + 0.12 * i + 0.45, 'thud', 0.3));
  OTHER_X.forEach((_, i) => add(cue(0, 3) + 0.15 * i + 0.45, 'thud', 0.3));
  [1, 2, 3].forEach((k) => add(cue(1, k) - 0.3, 'thud', 0.45));
  add(cue(2, 3), 'chime', 0.35); add(cue(3, 3), 'buzz', 0.32); add(cue(4, 2), 'chime', 0.35);
  return l;
};

export const Library3D = () => <Video3D id={ID} World={World} Overlay={Overlay} sfx={sfx} />;
