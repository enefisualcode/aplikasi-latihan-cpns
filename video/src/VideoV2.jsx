import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';

export const FPS = 30;
const GAP = 0.6;
// durasi klip suara (detik) per adegan
const CLIP = [22.05, 18.58, 10.22, 22.66, 8.18, 33.7];
const DUR = CLIP.map((d, i) => d + (i === 5 ? 1.2 : GAP));
export const TOTAL_FRAMES = Math.round(DUR.reduce((a, b) => a + b, 0) * FPS);

const C = {text: '#fff', soft: '#b8c4f5', gold: '#fbbf24', green: '#2dd4bf', red: '#f87171', card: 'rgba(255,255,255,0.10)', line: 'rgba(255,255,255,0.22)'};
const font = {fontFamily: 'Montserrat, Inter, "Segoe UI", Arial, sans-serif'};

const Reveal = ({at, children, style}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f - Math.round(at * fps), fps, config: {damping: 200}, durationInFrames: 14});
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * 26}px)`, ...style}}>{children}</div>;
};

const Frac = ({n, d, color, size = 1}) => (
  <span style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', margin: '0 6px', lineHeight: 1.12, color, fontSize: `${size}em`}}>
    <span style={{padding: '0 6px'}}>{n}</span>
    <span style={{borderTop: '0.07em solid currentColor', width: '100%'}} />
    <span style={{padding: '0 6px'}}>{d}</span>
  </span>
);
const Mixed = ({w, n, d, color}) => (
  <span style={{display: 'inline-flex', alignItems: 'center', color}}>{w}<Frac n={n} d={d} size={0.62} /></span>
);
const Op = ({children, color = C.soft}) => <span style={{margin: '0 16px', color}}>{children}</span>;
const Hi = ({children, color = C.gold}) => <span style={{color}}>{children}</span>;

const Card = ({label, children, border, style}) => (
  <div style={{background: C.card, border: `3px solid ${border || C.line}`, borderRadius: 34, padding: '34px 44px', width: '100%', ...style}}>
    {label && <div style={{fontSize: 34, color: C.soft, marginBottom: 14}}>{label}</div>}
    <div style={{fontSize: 84, fontWeight: 800, color: C.text, display: 'flex', alignItems: 'center', flexWrap: 'wrap'}}>{children}</div>
  </div>
);

const Header = () => (
  <div style={{position: 'absolute', top: 70, left: 70, right: 70, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
      <Img src={staticFile('logo-latihan-cpns-ikon.png')} style={{width: 84, height: 84, borderRadius: 24}} />
      <div style={{lineHeight: 1.1}}>
        <div style={{fontSize: 44, fontWeight: 800, color: C.text}}>Latihan CPNS</div>
        <div style={{fontSize: 22, letterSpacing: 7, color: C.soft, fontWeight: 600}}>TES SKD ONLINE</div>
      </div>
    </div>
    <div style={{fontSize: 30, color: C.soft}}>Soal S10-037</div>
  </div>
);

const Scene = ({children}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{...font, color: '#fff', opacity: o, background: 'linear-gradient(180deg, #0f1f66 0%, #1a3a9c 60%, #2551c4 100%)'}}>
      <Header />
      <AbsoluteFill style={{padding: '230px 70px 100px', justifyContent: 'center', gap: 44}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const Title = ({children, sub}) => (
  <Reveal at={0}>
    <div style={{fontSize: 70, fontWeight: 800, color: C.text}}>{children}</div>
    {sub && <div style={{fontSize: 36, color: C.soft, marginTop: 12}}>{sub}</div>}
  </Reveal>
);

const Problem = () => (
  <Card label="Hasil dari ... adalah" style={{justifyContent: 'center'}}>
    <div style={{width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 0.9 + 'em'}}>
      <Mixed w="4" n="1" d="3" /> <Op>+</Op> <Mixed w="6" n="10" d="15" /> <Op>−</Op> 18 <Op>×</Op> <Frac n="1" d="6" size={0.75} />
    </div>
  </Card>
);

const S1 = () => (
  <Scene>
    <Reveal at={0.2} style={{marginTop: 60}}>
      <Img src={staticFile('logo-latihan-cpns-latar-biru.png')} style={{width: '100%', borderRadius: 40}} />
    </Reveal>
    <Reveal at={5.4}><div style={{display: 'flex', gap: 16}}><span style={{background: C.card, padding: '8px 24px', borderRadius: 14, fontSize: 32, fontWeight: 700}}>TIU</span><span style={{fontSize: 32, color: C.soft, paddingTop: 8}}>Paket 10 · Nomor 37</span></div></Reveal>
    <Reveal at={5.6}><div style={{fontSize: 80, fontWeight: 800, lineHeight: 1.1}}>Pembahasan<br /><Hi>Soal Pecahan</Hi></div></Reveal>
    <Reveal at={8.6}><Problem /></Reveal>
    <Reveal at={18.6}><div style={{fontSize: 44, color: C.soft}}>Kita selesaikan <Hi>langkah demi langkah</Hi></div></Reveal>
  </Scene>
);

const S2 = () => (
  <Scene>
    <Title sub="Urutan operasi menentukan mana yang dikerjakan lebih dulu">Langkah 1: Kerjakan perkalian</Title>
    <Reveal at={1.2}>
      <Card style={{fontSize: 0.8 + 'em'}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%'}}>
          <Mixed w="4" n="1" d="3" /> <Op>+</Op> <Mixed w="6" n="10" d="15" /> <Op>−</Op>
          <span style={{border: `4px solid ${C.gold}`, borderRadius: 20, padding: '4px 18px', display: 'inline-flex', alignItems: 'center'}}>18 <Op color={C.text}>×</Op> <Frac n="1" d="6" size={0.75} /></span>
        </div>
      </Card>
    </Reveal>
    <Reveal at={4.6}>
      <Card border={C.gold} label="Urutan operasi">
        <span style={{fontSize: 64}}><Hi>× ÷</Hi> dulu, baru <span style={{color: '#7dd3fc'}}>+ −</span></span>
      </Card>
    </Reveal>
    <Reveal at={11.8}>
      <Card>
        18 <Op>×</Op> <Frac n="1" d="6" />
        <Reveal at={15.0} style={{display: 'inline-flex', alignItems: 'center'}}><Op>=</Op><Frac n="18" d="6" /></Reveal>
        <Reveal at={17.4} style={{display: 'inline-flex', alignItems: 'center'}}><Op>=</Op><Hi color={C.green}>3</Hi></Reveal>
      </Card>
    </Reveal>
  </Scene>
);

const S3 = () => (
  <Scene>
    <Title sub="Pecahan 10/15 dibagi bilangan yang sama">Langkah 2: Sederhanakan</Title>
    <Reveal at={3.2}>
      <Card border={C.gold}>
        <Frac n="10" d="15" />
        <Op>=</Op>
        <Frac n={<Hi>10 ÷ 5</Hi>} d={<Hi>15 ÷ 5</Hi>} size={0.85} />
        <Reveal at={8.9} style={{display: 'inline-flex', alignItems: 'center'}}><Op>=</Op><Frac n={<Hi color={C.green}>2</Hi>} d={<Hi color={C.green}>3</Hi>} /></Reveal>
      </Card>
    </Reveal>
  </Scene>
);

const S4 = () => (
  <Scene>
    <Title sub="Bilangan bulat dan pecahan dihitung terpisah">Langkah 3: Jumlahkan</Title>
    <Reveal at={1.4}>
      <Card style={{fontSize: 0.8 + 'em'}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%'}}><Mixed w="4" n="1" d="3" /> <Op>+</Op> <Mixed w="6" n="2" d="3" /></div>
      </Card>
    </Reveal>
    <Reveal at={6.3}>
      <Card label="Bilangan bulat">
        4 <Op>+</Op> 6 <Reveal at={9.9} style={{display: 'inline-flex'}}><Op>=</Op><Hi>10</Hi></Reveal>
      </Card>
    </Reveal>
    <Reveal at={10.9}>
      <Card label="Pecahan">
        <Frac n="1" d="3" size={0.8} /><Op>+</Op><Frac n="2" d="3" size={0.8} />
        <Reveal at={15.2} style={{display: 'inline-flex', alignItems: 'center'}}><Op>=</Op><Frac n="3" d="3" size={0.8} /></Reveal>
        <Reveal at={16.9} style={{display: 'inline-flex', alignItems: 'center'}}><Op>=</Op><Hi>1</Hi></Reveal>
      </Card>
    </Reveal>
    <Reveal at={18.4}>
      <Card label="Gabungkan" border={C.green}>
        10 <Op>+</Op> 1 <Reveal at={21.6} style={{display: 'inline-flex'}}><Op>=</Op><Hi color={C.green}>11</Hi></Reveal>
      </Card>
    </Reveal>
  </Scene>
);

const S5 = () => (
  <Scene>
    <Title sub="Pakai hasil perkalian dari langkah 1">Langkah 4: Kurangi</Title>
    <Reveal at={5.0}>
      <Card border={C.green} style={{justifyContent: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', fontSize: 1.5 + 'em'}}>
          11 <Op color={C.red}>−</Op> <span style={{color: C.red}}>3</span>
          <Reveal at={6.9} style={{display: 'inline-flex'}}><Op>=</Op><Hi color={C.green}>8</Hi></Reveal>
        </div>
      </Card>
    </Reveal>
    <Reveal at={5.2}><div style={{fontSize: 40, color: C.soft, textAlign: 'center'}}>3 berasal dari <Hi>18 × ⅙</Hi></div></Reveal>
  </Scene>
);

const S6 = () => {
  const items = [
    [1.6, 'Kerjakan perkalian', <>18 <Op>×</Op> <Frac n="1" d="6" size={0.8} /> <Op>=</Op> <Hi>3</Hi></>],
    [8.3, 'Sederhanakan', <><Frac n="10" d="15" size={0.8} /> <Op>=</Op> <Frac n="2" d="3" size={0.8} color={C.gold} /></>],
    [13.1, 'Jumlahkan', <><Mixed w="4" n="1" d="3" /> <Op>+</Op> <Mixed w="6" n="2" d="3" /> <Op>=</Op> <Hi>11</Hi></>],
    [19.7, 'Kurangi', <>11 <Op>−</Op> 3 <Op>=</Op> <Hi color={C.green}>8</Hi></>],
  ];
  return (
    <Scene>
      <Title>Rangkuman langkah</Title>
      {items.map(([at, label, body], i) => (
        <Reveal key={i} at={at}>
          <div style={{background: C.card, border: `3px solid ${C.line}`, borderRadius: 28, padding: '22px 36px', display: 'flex', alignItems: 'center', gap: 28}}>
            <div style={{width: 76, height: 76, borderRadius: 38, background: C.gold, color: '#0f1f66', fontSize: 44, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{i + 1}</div>
            <div>
              <div style={{fontSize: 32, color: C.soft, fontWeight: 600}}>{label}</div>
              <div style={{fontSize: 66, fontWeight: 800, display: 'flex', alignItems: 'center'}}>{body}</div>
            </div>
          </div>
        </Reveal>
      ))}
      <Reveal at={24.6}>
        <div style={{background: C.green, color: '#06324a', borderRadius: 34, padding: '30px 44px', textAlign: 'center', fontSize: 72, fontWeight: 800}}>Jawaban: C · 8 ✓</div>
      </Reveal>
      <Reveal at={29.8}><div style={{textAlign: 'center', fontSize: 40, color: C.soft}}>Latihan lagi di <b style={{color: C.text}}>Latihan CPNS</b></div></Reveal>
    </Scene>
  );
};

export const VideoV2 = () => {
  const scenes = [S1, S2, S3, S4, S5, S6];
  let from = 0;
  return (
    <AbsoluteFill style={{background: '#0f1f66'}}>
      {scenes.map((S, i) => {
        const start = from;
        const frames = Math.round(DUR[i] * FPS);
        from += frames;
        return (
          <Sequence key={i} from={start} durationInFrames={frames}>
            <S />
            <Audio src={staticFile(`w/s${i + 1}.mp3`)} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
