import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import timing from './timing.json';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

// Area aman YouTube Shorts: di luar kotak ini tertutup ikon (like, komentar,
// bagikan), judul/caption, nama channel, dan tombol pencarian.
// Margin kiri dan kanan dibuat sama supaya tampilan simetris.
export const SAFE = {left: 170, top: 250, right: 170, bottom: 500};
export const SAFE_W = W - SAFE.left - SAFE.right; // 740
export const SAFE_H = H - SAFE.top - SAFE.bottom; // 1170

export const C = {
  text: '#ffffff', soft: '#b8c4f5', gold: '#fbbf24', green: '#2dd4bf', red: '#f87171', sky: '#7dd3fc',
  card: 'rgba(255,255,255,0.10)', line: 'rgba(255,255,255,0.22)', navy: '#0f1f66',
};
export const font = {fontFamily: 'Montserrat, Inter, "Segoe UI", Arial, sans-serif'};

// ---------- waktu cue ----------
const CueCtx = createContext([0]);
const useCueSec = (at) => {
  const cues = useContext(CueCtx);
  if (typeof at === 'number' && Number.isInteger(at)) return cues[at] ?? 0;
  if (Array.isArray(at)) return (cues[at[0]] ?? 0) + at[1];
  return 0;
};

const useReveal = (at) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = useCueSec(at);
  return spring({frame: f - Math.round(t * fps), fps, config: {damping: 200}, durationInFrames: 14});
};

export const Reveal = ({at = 0, children, style}) => {
  const p = useReveal(at);
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * 22}px)`, ...style}}>{children}</div>;
};
export const R = ({at, children}) => {
  const p = useReveal(at);
  return <span style={{display: 'inline-flex', alignItems: 'center', opacity: p, transform: `scale(${0.85 + 0.15 * p})`}}>{children}</span>;
};

// ---------- notasi matematika ----------
export const F = ({n, d, color, size = 1}) => (
  <span style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', margin: '0 6px', lineHeight: 1.12, color, fontSize: `${size}em`}}>
    <span style={{padding: '0 6px', whiteSpace: 'nowrap'}}>{n}</span>
    <span style={{borderTop: '0.07em solid currentColor', width: '100%'}} />
    <span style={{padding: '0 6px', whiteSpace: 'nowrap'}}>{d}</span>
  </span>
);
export const M = ({w, n, d, color}) => (
  <span style={{display: 'inline-flex', alignItems: 'center', color}}>{w}<F n={n} d={d} size={0.62} /></span>
);
export const O = ({children, color = C.soft}) => <span style={{margin: '0 12px', color}}>{children}</span>;
export const Hi = ({children, color = C.gold}) => <span style={{color}}>{children}</span>;
export const Box = ({children, color = C.gold}) => (
  <span style={{border: `4px solid ${color}`, borderRadius: 18, padding: '2px 12px', display: 'inline-flex', alignItems: 'center'}}>{children}</span>
);

export const Card = ({label, children, border, size = 60, center}) => (
  <div style={{background: C.card, border: `3px solid ${border || C.line}`, borderRadius: 30, padding: '24px 32px', width: '100%', boxSizing: 'border-box'}}>
    {label && <div style={{fontSize: 28, color: C.soft, marginBottom: 8}}>{label}</div>}
    <div style={{fontSize: size, fontWeight: 800, color: C.text, display: 'flex', alignItems: 'center', flexWrap: 'wrap', justifyContent: center ? 'center' : 'flex-start', rowGap: 8}}>{children}</div>
  </div>
);

// Dua pilihan jawaban yang mengapit hasil hitungan
export const Between = ({lo, val, hi, dlo, dhi, pick, diffAt, pickAt}) => {
  const pd = useReveal(diffAt);
  const pp = useReveal(pickAt);
  const opt = (v, d, isPick) => (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
      <div style={{fontSize: 50, fontWeight: 800, padding: '14px 22px', borderRadius: 22, border: `4px solid ${isPick ? `rgba(45,212,191,${pp})` : C.line}`, background: isPick ? `rgba(45,212,191,${0.25 * pp})` : 'transparent', color: C.text, minWidth: 150, textAlign: 'center'}}>{v}</div>
      <div style={{fontSize: 28, color: isPick ? C.green : C.soft, opacity: pd, fontWeight: 700}}>selisih {d}</div>
    </div>
  );
  return (
    <div style={{background: C.card, border: `3px solid ${C.line}`, borderRadius: 30, padding: '28px 24px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between'}}>
      {opt(lo, dlo, pick === 'lo')}
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 14}}>
        <div style={{fontSize: 26, color: C.soft}}>hasil</div>
        <div style={{fontSize: 54, fontWeight: 800, color: C.gold}}>{val}</div>
      </div>
      {opt(hi, dhi, pick === 'hi')}
    </div>
  );
};

// ---------- bingkai ----------
export const Header = ({id}) => (
  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 84}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
      <Img src={staticFile('logo-latihan-cpns-ikon.png')} style={{width: 76, height: 76, borderRadius: 22}} />
      <div style={{lineHeight: 1.1}}>
        <div style={{fontSize: 38, fontWeight: 800, color: C.text}}>Latihan CPNS</div>
        <div style={{fontSize: 18, letterSpacing: 6, color: C.soft, fontWeight: 600}}>TES SKD ONLINE</div>
      </div>
    </div>
    <div style={{fontSize: 24, color: C.soft, background: C.card, borderRadius: 14, padding: '8px 16px'}}>Soal {id}</div>
  </div>
);

const Title = ({title, sub}) => (
  <Reveal at={0}>
    <div style={{fontSize: 52, fontWeight: 800, color: C.text, lineHeight: 1.12}}>{title}</div>
    {sub && <div style={{fontSize: 30, color: C.soft, marginTop: 10, lineHeight: 1.25}}>{sub}</div>}
  </Reveal>
);

const IntroScene = ({q}) => (
  <>
    <Reveal at={[0, 0.1]}><Img src={staticFile('logo-latihan-cpns-latar-biru.png')} style={{width: '100%', borderRadius: 30, display: 'block'}} /></Reveal>
    <Reveal at={[0, 0.6]}>
      <div style={{display: 'flex', gap: 14, alignItems: 'center', marginBottom: 14}}>
        <span style={{background: C.card, padding: '6px 18px', borderRadius: 12, fontSize: 28, fontWeight: 700}}>TIU</span>
        <span style={{fontSize: 28, color: C.soft}}>Paket {q.paket} · Nomor {q.no}</span>
      </div>
      <div style={{fontSize: 66, fontWeight: 800, lineHeight: 1.08}}>Pembahasan<br /><Hi>{q.topik}</Hi></div>
    </Reveal>
    <Reveal at={1}><Card label={q.tanya} size={q.problemSize || 60} center>{q.problem}</Card></Reveal>
    <Reveal at={2}>
      <div style={{display: 'flex', gap: 12, justifyContent: 'space-between'}}>
        {q.options.map((o, i) => (
          <div key={i} style={{flex: 1, background: C.card, border: `2px solid ${C.line}`, borderRadius: 16, padding: '12px 0', textAlign: 'center', fontSize: 30, fontWeight: 700}}>
            <span style={{color: C.soft}}>{'ABCDE'[i]}.</span> {o}
          </div>
        ))}
      </div>
    </Reveal>
  </>
);

const RecapScene = ({q, s}) => (
  <>
    <Title title="Rangkuman" />
    {s.rows.map(([label, body], i) => (
      <Reveal key={i} at={s.rowsAt ? s.rowsAt[i] : [1, i * 0.35]}>
        <div style={{background: C.card, border: `3px solid ${C.line}`, borderRadius: 26, padding: '16px 26px', display: 'flex', alignItems: 'center', gap: 22}}>
          <div style={{width: 60, height: 60, borderRadius: 30, background: C.gold, color: C.navy, fontSize: 34, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{i + 1}</div>
          <div>
            <div style={{fontSize: 26, color: C.soft, fontWeight: 600}}>{label}</div>
            <div style={{fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', flexWrap: 'wrap'}}>{body}</div>
          </div>
        </div>
      </Reveal>
    ))}
    <Reveal at={s.answerAt ?? 2}>
      <div style={{background: C.green, color: '#06324a', borderRadius: 30, padding: '24px 30px', textAlign: 'center', fontSize: 60, fontWeight: 800}}>Jawaban: {q.key} · {q.answer} ✓</div>
    </Reveal>
    <Reveal at={s.closingAt ?? 3}>
      <div style={{textAlign: 'center', fontSize: 34, color: C.soft}}>Latihan soal lainnya di <b style={{color: C.text}}>Latihan CPNS</b></div>
    </Reveal>
  </>
);

const StepScene = ({s}) => (
  <>
    <Title title={s.title} sub={s.sub} />
    {s.items.map((it, i) => <Reveal key={i} at={it.at}>{it.el}</Reveal>)}
  </>
);

const Guides = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: SAFE.top, background: 'rgba(255,0,0,0.35)'}} />
    <div style={{position: 'absolute', left: 0, bottom: 0, width: W, height: SAFE.bottom, background: 'rgba(255,0,0,0.35)'}} />
    <div style={{position: 'absolute', right: 0, top: SAFE.top, width: SAFE.right, height: SAFE_H, background: 'rgba(255,0,0,0.35)'}} />
    <div style={{position: 'absolute', left: 0, top: SAFE.top, width: SAFE.left, height: SAFE_H, background: 'rgba(255,0,0,0.18)'}} />
    {['♥', '💬', '↗', '⟳'].map((t, i) => (
      <div key={i} style={{position: 'absolute', right: 40, top: 1000 + i * 150, width: 100, height: 100, borderRadius: 50, background: 'rgba(0,0,0,0.55)', color: '#fff', fontSize: 50, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{t}</div>
    ))}
    <div style={{position: 'absolute', left: 40, bottom: 140, width: 820, color: '#fff', fontSize: 34, background: 'rgba(0,0,0,0.5)', padding: 16}}>@latihancpns · Subscribe<br />Judul / caption video Shorts ...</div>
  </AbsoluteFill>
);

export const totalFrames = (id) => Math.round(timing[id].dur * FPS);

export const Short = ({q, guides}) => {
  const t = timing[q.id];
  const scenes = t.scenes;
  return (
    <AbsoluteFill style={{...font, color: C.text, background: 'linear-gradient(180deg, #0f1f66 0%, #1a3a9c 60%, #2551c4 100%)'}}>
      <div style={{position: 'absolute', left: -200, top: -200, width: 700, height: 700, borderRadius: 350, background: 'radial-gradient(circle, rgba(125,211,252,0.18), transparent 70%)'}} />
      <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top, width: SAFE_W, height: SAFE_H, display: 'flex', flexDirection: 'column'}}>
        <Header id={q.id} />
        <div style={{position: 'relative', flex: 1}}>
          {q.scenes.map((s, i) => {
            const start = scenes[i].start;
            const end = i + 1 < scenes.length ? scenes[i + 1].start : t.dur;
            const from = Math.round(start * FPS);
            const cues = scenes[i].cues.map((c) => Math.max(0, c - start));
            return (
              <Sequence key={i} from={from} durationInFrames={Math.round(end * FPS) - from} layout="none">
                <SceneFade>
                  <CueCtx.Provider value={cues}>
                    {s.type === 'intro' ? <IntroScene q={q} /> : s.type === 'recap' ? <RecapScene q={q} s={s} /> : <StepScene s={s} />}
                  </CueCtx.Provider>
                </SceneFade>
              </Sequence>
            );
          })}
        </div>
      </div>
      <Audio src={staticFile(`shorts/${q.id}.mp3`)} />
      {guides && <Guides />}
    </AbsoluteFill>
  );
};

const SceneFade = ({children}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26, paddingTop: 16}}>{children}</div>
  );
};
