import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, useVideoConfig} from 'remotion';

export const FPS = 30;
const s = (sec) => Math.round(sec * FPS);
export const TOTAL_FRAMES = s(78.6);

// Waktu mulai tiap bagian (detik), disesuaikan dengan jeda pada audio narasi
const T = {intro: 0, langkah1: 15.6, langkah2: 38.4, langkah3: 56.1, kurang: 64.1, jawab: 68.2, end: 78.6};

const C = {bg: '#0f172a', card: '#1e293b', text: '#f1f5f9', muted: '#94a3b8', blue: '#38bdf8', amber: '#fbbf24', green: '#4ade80', red: '#f87171'};
const font = {fontFamily: 'Inter, "Segoe UI", Arial, sans-serif'};

const useFade = (start = 0, dur = 12) => {
  const f = useCurrentFrame();
  return interpolate(f, [start, start + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
};

const Show = ({at, children, style}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f - s(at), fps, config: {damping: 200}});
  return (
    <div style={{opacity: p, transform: `translateY(${(1 - p) * 24}px)`, ...style}}>{children}</div>
  );
};

const Frac = ({n, d, color = C.text, size = 1}) => (
  <span style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', margin: '0 8px', lineHeight: 1.1, color, fontSize: `${size}em`}}>
    <span style={{padding: '0 8px'}}>{n}</span>
    <span style={{borderTop: `0.07em solid ${color}`, width: '100%', height: 0}} />
    <span style={{padding: '0 8px'}}>{d}</span>
  </span>
);

const Mixed = ({w, n, d, color}) => (
  <span style={{display: 'inline-flex', alignItems: 'center', color}}>
    <span>{w}</span>
    <Frac n={n} d={d} color={color} size={0.7} />
  </span>
);

const Op = ({children}) => <span style={{margin: '0 14px', color: C.muted}}>{children}</span>;

const Title = ({children, color = C.blue}) => (
  <div style={{fontSize: 44, fontWeight: 700, color, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 36}}>{children}</div>
);

const Line = ({children, big = 96, style}) => (
  <div style={{fontSize: big, color: C.text, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', ...style}}>{children}</div>
);

const Note = ({children, at, color = C.muted}) => (
  <Show at={at} style={{fontSize: 40, color, textAlign: 'center', marginTop: 28}}>{children}</Show>
);

const Layout = ({children, badge}) => {
  const o = useFade(0, 10);
  return (
    <AbsoluteFill style={{...font, background: `radial-gradient(circle at 20% 10%, #1e3a5f 0%, ${C.bg} 60%)`, opacity: o}}>
      <div style={{position: 'absolute', top: 40, left: 60, display: 'flex', gap: 16, alignItems: 'center'}}>
        <div style={{background: C.blue, color: C.bg, fontWeight: 800, fontSize: 30, padding: '8px 22px', borderRadius: 12}}>Paket 10 · No. 37</div>
        <div style={{color: C.muted, fontSize: 30}}>TIU · Aritmetika</div>
      </div>
      {badge && <div style={{position: 'absolute', top: 40, right: 60, background: C.card, color: C.amber, fontWeight: 700, fontSize: 30, padding: '8px 22px', borderRadius: 12}}>{badge}</div>}
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: '120px 100px 60px'}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const Intro = () => (
  <Layout>
    <Title>Soal</Title>
    <Show at={0.3}>
      <Line big={88}>
        <Mixed w="4" n="1" d="3" /> <Op>+</Op> <Mixed w="6" n="10" d="15" /> <Op>−</Op> 18 <Op>×</Op> <Frac n="1" d="6" size={0.8} />
      </Line>
    </Show>
    <Show at={8} style={{marginTop: 50, fontSize: 56, color: C.amber, fontWeight: 700}}>Hasilnya adalah …</Show>
    <Show at={11} style={{marginTop: 40, display: 'flex', gap: 28, fontSize: 44, color: C.text}}>
      {['A. 5', 'B. 7', 'C. 8', 'D. 9', 'E. 11'].map((o) => (
        <div key={o} style={{background: C.card, padding: '14px 30px', borderRadius: 14}}>{o}</div>
      ))}
    </Show>
  </Layout>
);

const Langkah1 = () => (
  <Layout badge="Langkah 1">
    <Title>Pisahkan bilangan campuran</Title>
    <Show at={1}>
      <Line big={84}><Mixed w="4" n="1" d="3" color={C.blue} /> <Op>=</Op> 4 <Op>+</Op> <Frac n="1" d="3" color={C.blue} size={0.85} /></Line>
    </Show>
    <Show at={7} style={{marginTop: 50}}>
      <Line big={84}><Mixed w="6" n="10" d="15" color={C.amber} /> <Op>=</Op> 6 <Op>+</Op> <Frac n="10" d="15" color={C.amber} size={0.85} /></Line>
    </Show>
    <Show at={14} style={{marginTop: 50}}>
      <Line big={84}><Frac n="10" d="15" color={C.amber} size={0.85} /> <Op>=</Op> <Frac n="10 ÷ 5" d="15 ÷ 5" size={0.85} /> <Op>=</Op> <Frac n="2" d="3" color={C.green} size={0.85} /></Line>
    </Show>
    <Note at={16}>Sederhanakan dengan membagi pembilang dan penyebut dengan 5</Note>
  </Layout>
);

const Langkah2 = () => (
  <Layout badge="Langkah 2">
    <Title>Jumlahkan</Title>
    <Show at={1}>
      <Line big={80}>4 <Op>+</Op> 6 <Op>=</Op> <span style={{color: C.green}}>10</span></Line>
      <Note at={2}>Bilangan bulatnya</Note>
    </Show>
    <Show at={7} style={{marginTop: 40}}>
      <Line big={80}><Frac n="1" d="3" color={C.blue} /> <Op>+</Op> <Frac n="2" d="3" color={C.green} /> <Op>=</Op> <Frac n="3" d="3" /> <Op>=</Op> <span style={{color: C.green}}>1</span></Line>
      <Note at={8}>Pecahannya</Note>
    </Show>
    <Show at={14} style={{marginTop: 40}}>
      <Line big={90} style={{color: C.amber}}>10 + 1 = 11</Line>
    </Show>
  </Layout>
);

const Langkah3 = () => (
  <Layout badge="Langkah 3">
    <Title>Hitung perkalian</Title>
    <Show at={0.8}>
      <Line big={90}>18 <Op>×</Op> <Frac n="1" d="6" /> <Op>=</Op> <Frac n="18" d="6" /> <Op>=</Op> <span style={{color: C.green}}>3</span></Line>
    </Show>
  </Layout>
);

const Kurang = () => (
  <Layout badge="Langkah akhir">
    <Title>Kurangkan</Title>
    <Show at={0.6}><Line big={120}>11 <Op>−</Op> 3 <Op>=</Op> <span style={{color: C.green}}>8</span></Line></Show>
  </Layout>
);

const Jawab = () => {
  const opts = ['A. 5', 'B. 7', 'C. 8', 'D. 9', 'E. 11'];
  return (
    <Layout badge="Jawaban">
      <Title color={C.green}>Jawaban yang benar</Title>
      <div style={{display: 'flex', gap: 28, fontSize: 56}}>
        {opts.map((o, i) => {
          const ok = o.startsWith('C');
          return (
            <Show key={o} at={0.2 + i * 0.15}>
              <div style={{background: ok ? C.green : C.card, color: ok ? C.bg : C.muted, fontWeight: ok ? 800 : 500, padding: '24px 44px', borderRadius: 18, transform: ok ? 'scale(1.15)' : undefined}}>{o}</div>
            </Show>
          );
        })}
      </div>
      <Show at={2} style={{marginTop: 60, fontSize: 52, color: C.text}}>Selamat belajar! 🎓</Show>
    </Layout>
  );
};

const part = (a, b, el) => ({from: s(a), dur: s(b - a), el});

export const Video = () => {
  const parts = [
    part(T.intro, T.langkah1, <Intro />),
    part(T.langkah1, T.langkah2, <Langkah1 />),
    part(T.langkah2, T.langkah3, <Langkah2 />),
    part(T.langkah3, T.kurang, <Langkah3 />),
    part(T.kurang, T.jawab, <Kurang />),
    part(T.jawab, T.end, <Jawab />),
  ];
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {parts.map((p, i) => (
        <Sequence key={i} from={p.from} durationInFrames={p.dur}>{p.el}</Sequence>
      ))}
      <Audio src={staticFile('narasi.mp3')} />
    </AbsoluteFill>
  );
};
