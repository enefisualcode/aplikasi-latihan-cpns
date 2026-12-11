import React from 'react';
import timing from '../shorts/timing.json';
import {C} from '../shorts/Short.jsx';
import {ease, clamp01, lerp, pop, Label, Person, Cam, Rv, Chip, Formula, CueRv} from './Silogisme3D.jsx';
import {Video3D, Ground, Title, Check, interp, frames} from './Shell3D.jsx';

export const ID = 'S11-035';
export const totalFrames = () => frames(ID);
const GREEN = '#2dd4bf', GOLD = '#fbbf24', BLUE = '#38bdf8', RED = '#f87171';
const cue = (i, k) => timing[ID].scenes[i].cues[k];

// rambu: tiang + papan panah
const Sign = ({x, z, rot = 0, s, color = GREEN}) => s <= 0 ? null : (
  <group position={[x, 0, z]} rotation={[0, rot, 0]} scale={s}>
    <mesh position={[0, 0.8, 0]}><boxGeometry args={[0.1, 1.6, 0.1]} /><meshStandardMaterial color="#e5e7eb" /></mesh>
    <mesh position={[0.25, 1.55, 0]}><boxGeometry args={[0.9, 0.34, 0.08]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} /></mesh>
    <mesh position={[0.78, 1.55, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.24, 0.24, 0.08]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} /></mesh>
  </group>
);

const Hall = () => (
  <group position={[0, 0, -6.2]}>
    <mesh position={[0, 2, 0]}><boxGeometry args={[9, 4, 3]} /><meshStandardMaterial color="#4a6bd6" roughness={0.8} /></mesh>
    <mesh position={[0, 4.15, 0]}><boxGeometry args={[9.6, 0.3, 3.5]} /><meshStandardMaterial color="#2c43a3" /></mesh>
    <mesh position={[0, 1.2, 1.52]}><planeGeometry args={[1.8, 2.4]} /><meshStandardMaterial color="#0b1650" /></mesh>
    <Label text="RUANG PAMER" pos={[0, 3.45, 1.56]} size={[3.6, 0.7]} color="#fff" bg="#0f1f66" />
  </group>
);

const Floor = () => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -1.2]}><planeGeometry args={[2.4, 14.5]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0.8]}><planeGeometry args={[10, 2.4]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
  </>
);

// rambu yang menumpuk di persimpangan
const CLUSTER = Array.from({length: 9}, (_, i) => ({x: -2.6 + (i % 5) * 1.3 + (i > 4 ? 0.65 : 0), z: 0.3 + Math.floor(i / 5) * 1.0 + (i % 2) * 0.25, rot: (i * 1.7) % 6.28 - 3.14}));

const Bubble = ({s, pos, text = '?'}) => s <= 0 ? null : <Label text={text} pos={pos} size={[0.9, 0.9]} scale={s} color="#0f1f66" bg="#fbbf24" />;

const World = ({t}) => {
  const sc = timing[ID].scenes; const T = sc.map((x) => x.start); const dur = timing[ID].dur;
  // rambu di sepanjang jalan (adegan 0-1)
  const line = [
    {x: 0.9, z: 4.2, at: cue(1, 1)}, {x: -0.9, z: 2.2, at: cue(1, 2)}, {x: 0.9, z: 0.5, at: cue(1, 2) + 0.3},
    {x: -0.9, z: -1.8, at: cue(1, 3)}, {x: 0.9, z: -3.6, at: cue(1, 3) + 0.3},
  ];
  // pengunjung: berjalan ke ruang pamer di adegan 1, lalu ke persimpangan di adegan 2
  let vz = 6, bob = 0, rot = Math.PI, shake = 0;
  if (t < T[1]) { vz = 6; rot = 0; }
  else if (t < T[2]) { const p = ease((t - (T[1] + 0.5)) / (T[2] - T[1] - 1.5)); vz = lerp(6, -4.8, p); bob = p > 0 && p < 1 ? Math.abs(Math.sin(t * 9)) * 0.1 : 0; rot = 0; }
  else { const p = ease((t - (T[2] + 0.4)) / 2.2); vz = lerp(6, 1.9, p); bob = p > 0 && p < 1 ? Math.abs(Math.sin(t * 9)) * 0.1 : 0; rot = 0;
    if (t > cue(2, 2)) shake = Math.sin((t - cue(2, 2)) * 5) * 0.18; }
  const confused = t > cue(2, 2);
  const kf = [
    [0, [0, 9.0, 12.5], [0, 0.4, -1.5]], [T[1], [-1.5, 8.6, 12.0], [0, 0.4, -1.5]], [T[2], [0, 8.2, 10.6], [0, 0.6, -0.4]],
    [T[3], [1.5, 8.0, 10.4], [0, 0.8, -0.2]], [T[4], [-1.2, 7.8, 10.4], [0, 1.0, -0.2]], [dur, [1.2, 7.6, 10.4], [0, 1.0, -0.2]],
  ];
  const cp = interp(t, kf, 0), cl = interp(t, kf, 1);
  const clusterOn = t >= T[2] ? 1 : 0;
  return (
    <>
      <Cam pos={cp} look={cl} />
      <Ground />
      <Floor />
      <Hall />
      {t < T[2] && line.map((l, i) => <Sign key={i} x={l.x} z={l.z} rot={l.x > 0 ? 0 : Math.PI} s={pop(t, l.at, 0.4)} />)}
      {clusterOn && CLUSTER.map((c, i) => <Sign key={i} x={c.x} z={c.z} rot={c.rot} s={pop(t, cue(2, 1) + 0.12 * i, 0.4)} color={i % 2 ? GOLD : GREEN} />)}
      <Person x={0} z={vz} color={GOLD} bob={bob} rotY={rot} shake={shake} />
      <Bubble s={confused ? pop(t, cue(2, 2), 0.4) : 0} pos={[-0.4 + shake, 2.5, 1.9]} />
      <Bubble s={confused ? pop(t, cue(2, 2) + 0.35, 0.4) : 0} pos={[0.5 + shake, 2.9, 1.9]} />
      <Check s={pop(t, cue(4, 1), 0.5)} pos={[0, 4.0, 0.3]} />
    </>
  );
};

const Bar = ({label, w, color}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 27, fontWeight: 700}}>
    <span style={{width: 190, color: C.soft}}>{label}</span>
    <div style={{flex: 1, background: C.card, borderRadius: 14, height: 38}}><div style={{width: `${w}%`, height: '100%', background: color, borderRadius: 14}} /></div>
  </div>
);

const Overlay = ({i}) => {
  const titles = ['Pembahasan Penalaran', 'Pahami Argumen', 'Cari Kebalikannya', 'Periksa Pilihan', 'Kesimpulan'];
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Rv at={0}>
        <Title sub={i === 0 && (
          <div style={{display: 'flex', gap: 14, alignItems: 'center', marginBottom: 6}}>
            <span style={{background: C.card, padding: '4px 16px', borderRadius: 12, fontSize: 26, fontWeight: 700}}>TIU</span>
            <span style={{fontSize: 26, color: C.soft}}>Paket 11 · Nomor 35</span>
          </div>)}>
          {i === 0 ? <>Pembahasan <span style={{color: C.gold}}>Penalaran</span></> : titles[i]}
        </Title>
      </Rv>
      <div style={{position: 'absolute', left: 0, bottom: 0, width: '100%', display: 'flex', flexDirection: 'column', gap: 12}}>
        {i === 0 && (<>
          <CueRv k={1}><Chip color={GREEN} letter="↑">Makin banyak rambu petunjuk dipasang</Chip></CueRv>
          <CueRv k={2}><Chip color={BLUE} letter="↓">Makin singkat waktu mencapai ruang pamer</Chip></CueRv>
          <CueRv k={3}><Formula color={RED} size={40}>Cari yang MEMPERLEMAH</Formula></CueRv>
        </>)}
        {i === 1 && (<>
          <CueRv k={1}><Bar label="1 rambu" w={90} color={BLUE} /></CueRv>
          <CueRv k={2}><Bar label="3 rambu" w={60} color={BLUE} /></CueRv>
          <CueRv k={3}><Bar label="5 rambu" w={30} color={GREEN} /></CueRv>
        </>)}
        {i === 2 && (<>
          <CueRv k={1}><Chip color={GOLD} letter="!">Rambu menumpuk di satu persimpangan</Chip></CueRv>
          <CueRv k={2}><Chip color={RED} letter="?">Pengunjung bingung memilih arah</Chip></CueRv>
          <CueRv k={3}><Bar label="Waktu tempuh" w={92} color={RED} /></CueRv>
        </>)}
        {i === 3 && (<>
          <CueRv k={1}><Chip color={GREEN} letter="A·E">Mendukung manfaat rambu</Chip></CueRv>
          <CueRv k={2}><Chip color="#94a3b8" letter="B·D">Bukan soal jumlah rambu</Chip></CueRv>
          <CueRv k={3}><Chip color={GOLD} letter="C">Rambu berlebih → lebih lambat</Chip></CueRv>
        </>)}
        {i === 4 && (<>
          <CueRv k={1}><Chip color={GOLD}>Terlalu banyak rambu membuat pengunjung lebih lama menentukan arah.</Chip></CueRv>
          <CueRv k={2}><div style={{background: GREEN, color: '#0f1f66', borderRadius: 30, padding: '20px 26px', fontSize: 56, fontWeight: 800, textAlign: 'center'}}>Jawaban: C ✓</div></CueRv>
        </>)}
      </div>
    </div>
  );
};

const sfx = (s) => {
  const l = []; const add = (t, f, v = 0.35) => l.push({t, f, v});
  s.forEach((x) => add(x.start + 0.02, 'whoosh', 0.35));
  s.forEach((x) => x.cues.slice(1).forEach((c) => add(c, 'pop', 0.28)));
  [cue(1, 1), cue(1, 2), cue(1, 2) + 0.3, cue(1, 3), cue(1, 3) + 0.3].forEach((c) => add(c, 'ding', 0.25));
  CLUSTER.forEach((_, i) => add(cue(2, 1) + 0.12 * i, 'pop', 0.2));
  add(cue(2, 2), 'buzz', 0.3); add(cue(3, 3), 'ding', 0.3); add(cue(4, 1), 'chime', 0.35);
  return l;
};

export const Museum3D = () => <Video3D id={ID} World={World} Overlay={Overlay} sfx={sfx} />;
