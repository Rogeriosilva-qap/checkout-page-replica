// Reel de novidade: as Fichas Táticas agora podem ser OUVIDAS e o áudio BAIXADO em MP3.
// Paleta do perfil (preto/vermelho/branco); o dourado aparece só dentro da gravação real da plataforma.
// Gravação: conta de teste, /fichas/transito-habilitacao, viewport 390×844 @2x (public/fichas-audio/tela.mp4).
// Áudio da ficha: o MP3 real baixado pelo botão "Baixar áudio" (voz Azure do site).
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-fichas-audio.json";
import { C, FONT, MONO } from "../theme";

const FPS = 30;
export const TOTAL_FICHAS_AUDIO = 30 * FPS;
const NARR = narrJson as { cenas: Record<string, { arquivo: string; duracao: number }> };
const s2f = (s: number) => Math.round(s * FPS);

// Gravação: começa no segundo 0,8 da tela e entra no Reel aos 3 s. O áudio da ficha começou aos 2,944 s da gravação.
const REC_IN = 0.8;
const T_TELA = 3;
const rec = (t: number) => T_TELA + (t - REC_IN);
const T_AUDIO = rec(2.944);
const T_ICONES = 18.2;
const T_FIM = 24;

/** Legendas (também viram o .srt). Tempos em segundos do Reel. */
export const CUES: { from: number; to: number; text: string; tela?: boolean }[] = [
  { from: 0.3, to: 1.2, text: "Sem tempo pra ler?" },
  { from: 1.2, to: 2.95, text: "Então ouve." },
  ...[
    [0.0, 2.9, "Ficha tática: Trânsito, habilitação."],
    [3.0, 6.9, "Código de Trânsito Brasileiro, artigos 140 a 160."],
    [7.2, 11.3, "Requisitos, categorias A a E, exigências para D e E,"],
    [11.5, 16.7, "exames e sua validade, Permissão para Dirigir, toxicológico e a CNH."],
  ].map(([a, b, t]) => ({ from: T_AUDIO + (a as number), to: T_AUDIO + (b as number), text: t as string, tela: true })),
  { from: T_FIM + 0.3, to: T_FIM + 1.5, text: "Fichas táticas em áudio." },
  { from: T_FIM + 1.5, to: T_FIM + 3.3, text: "Simulados Operação Aprovação." },
  { from: T_FIM + 3.3, to: T_FIM + 5.5, text: "Link na bio." },
];

const pop = (f: number, at: number, fps: number) => spring({ frame: f - at, fps, config: { damping: 14, stiffness: 220 } });
const Svg: React.FC<{ d: string; size: number; color?: string; sw?: number }> = ({ d, size, color = "#fff", sw = 1.7 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: d }} />
);
const IC = {
  sirene: '<path d="M7 18v-6a5 5 0 1 1 10 0v6"/><path d="M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z"/><path d="M21 12h1"/><path d="M18.5 4.5 18 5"/><path d="M2 12h1"/><path d="M12 2v1"/><path d="m4.929 4.929.707.707"/><path d="M12 12v6"/>',
  carro: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  halter: '<path d="M6 6v12M18 6v12M3 9v6M21 9v6M6 12h12"/>',
  louca: '<circle cx="12" cy="13" r="7.5"/><circle cx="12" cy="13" r="3.5"/><path d="M12 2.5v2M7.5 3.5l1 1.7M16.5 3.5l-1 1.7"/>',
  fone: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
  baixar: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  offline: '<path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/>',
};

const Fundo: React.FC = () => (
  <>
    <AbsoluteFill style={{ backgroundColor: C.bg }} />
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px", opacity: 0.6 }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, rgba(227,25,43,.16), transparent 55%)" }} />
    {[[40, 120, "tl"], [40, 120, "tr"], [40, 1500, "bl"], [40, 1500, "br"]].map(([x, y, k]) => {
      const right = String(k).includes("r"), bottom = String(k).includes("b");
      return <div key={k as string} style={{ position: "absolute", [right ? "right" : "left"]: x, top: y, width: 64, height: 64, borderColor: C.red, borderStyle: "solid", borderWidth: 0, [right ? "borderRight" : "borderLeft"]: "5px solid " + C.red, [bottom ? "borderBottom" : "borderTop"]: "5px solid " + C.red } as React.CSSProperties} />;
    })}
    <Img src={staticFile("fichas-audio/selo.png")} style={{ position: "absolute", left: 120, top: 150, width: 84, height: 84 }} />
    <div style={{ position: "absolute", right: 120, top: 176, fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: C.red }}>// NOVO</div>
  </>
);

const Legenda: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const c = CUES.find((x) => x.tela && t >= x.from && t < x.to);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1340, display: "flex", justifyContent: "center", zIndex: 20 }}>
      <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 46, lineHeight: 1.22, color: C.white, textAlign: "center", background: "rgba(14,14,17,.88)", border: "2px solid rgba(255,255,255,.14)", borderRadius: 14, padding: "10px 24px" }}>{c.text}</span>
    </div>
  );
};

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cenas: [string, string][] = [[IC.sirene, "No plantão"], [IC.carro, "Dirigindo"], [IC.halter, "Na academia"], [IC.louca, "Lavando louça"]];
  const i = Math.min(3, Math.floor(f / 11));
  const ouve = f >= s2f(1.25);
  const a = pop(f, 0, fps);
  const b = pop(f, s2f(1.25), fps);
  const k = pop(f % 11, 0, fps);
  return (
    <AbsoluteFill>
      {!ouve ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <div style={{ width: 300, height: 300, borderRadius: 150, border: `8px solid ${C.red}`, background: C.box, display: "grid", placeItems: "center", boxShadow: "0 0 60px rgba(227,25,43,.45)", transform: `scale(${0.85 + 0.15 * k})` }}><Svg d={cenas[i][0]} size={160} /></div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 5, color: C.gray, textTransform: "uppercase" }}>{cenas[i][1]}</div>
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 860, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 112, lineHeight: 0.95, textTransform: "uppercase", color: C.white, opacity: a, transform: `scale(${0.8 + 0.2 * a})` }}>Sem tempo<br /><span style={{ color: C.red, fontStyle: "italic" }}>pra ler?</span></div>
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center" }}>
            <div style={{ width: 340, height: 340, borderRadius: 170, border: `10px solid ${C.red}`, background: C.box, display: "grid", placeItems: "center", boxShadow: "0 0 80px rgba(227,25,43,.6)", transform: `scale(${0.6 + 0.4 * b})` }}><Svg d={IC.fone} size={190} /></div>
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 860, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 150, lineHeight: 0.95, textTransform: "uppercase", color: C.white, transform: `scale(${1.3 - 0.3 * b})`, opacity: b }}>Então <span style={{ color: C.red, fontStyle: "italic" }}>ouve.</span></div>
        </>
      )}
    </AbsoluteFill>
  );
};

/** Celular com a gravação real. Coordenadas da gravação em px CSS (390 de largura). */
const PW = 470;
const K = PW / 390;
const PX = (1080 - PW) / 2;
const PY = 300;
const PH = 844 * K;
const box = { ouvir: { x: 269.4, y: 529.4, w: 87.6, h: 44 }, volta: { x: 8, y: 738, w: 44, h: 44 }, av: { x: 173, y: 738, w: 44, h: 44 }, vel: { x: 249.5, y: 738, w: 56, h: 44 }, dl: { x: 258.3, y: 692, w: 119.7, h: 36 } };
const Tela: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS + T_TELA;
  const ent = pop(f, 0, fps);
  const zoom = interpolate(t, [9.3, 9.9, 13.7, 14.2], [1, 1.25, 1.25, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => x * x * (3 - 2 * x) });
  const anel = (b: { x: number; y: number; w: number; h: number }, de: number, ate: number, key: string) => {
    const o = interpolate(t, [de, de + 0.25, ate - 0.25, ate], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const pulso = 1 + 0.08 * Math.sin((t - de) * 9);
    const r = Math.max(b.w, b.h) * K * 0.75 + 14;
    return <div key={key} style={{ position: "absolute", left: (b.x + b.w / 2) * K - r, top: (b.y + b.h / 2) * K - r, width: r * 2, height: r * 2, borderRadius: r, border: `5px solid ${C.red}`, boxShadow: "0 0 24px rgba(227,25,43,.8)", opacity: o, transform: `scale(${pulso})` }} />;
  };
  const rotulos: [number, number, string][] = [
    [3.0, rec(2.944), "Toca em OUVIR"],
    [rec(2.944), 9.6, "A ficha vira áudio"],
    [9.6, rec(9.3), "Volta e avança 15 s"],
    [rec(9.3), rec(12.0), "Muda a velocidade"],
    [rec(12.0), T_ICONES + 0.1, "Baixa o MP3"],
  ];
  const rot = rotulos.find(([a, b]) => t >= a && t < b);
  const rs = rot ? pop(f, s2f(rot[0] - T_TELA), fps) : 0;
  return (
    <AbsoluteFill>
      {rot ? <div style={{ position: "absolute", left: 60, right: 60, top: 196, textAlign: "center", opacity: rs, transform: `translateY(${(1 - rs) * -20}px)` }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 62, textTransform: "uppercase", color: C.white, background: C.red, borderRadius: 12, padding: "4px 26px" }}>{rot[2]}</span>
      </div> : null}
      <div style={{ position: "absolute", left: PX, top: PY, width: PW, height: PH * 0.985, overflow: "hidden", borderRadius: 36, border: "5px solid #2A2A32", boxShadow: "0 30px 90px rgba(0,0,0,.7), 0 0 0 2px rgba(227,25,43,.35)", opacity: ent, transform: `scale(${0.92 + 0.08 * ent})` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: PW, height: PH, transform: `scale(${zoom})`, transformOrigin: `${28 * K}px ${800 * K}px` }}>
          <OffthreadVideo src={staticFile("fichas-audio/tela.mp4")} startFrom={s2f(REC_IN)} muted style={{ width: PW, height: PH }} />
          {anel(box.ouvir, rec(1.45), rec(2.7), "o")}
          {anel(box.volta, 10.0, rec(9.3), "v")}
          {anel(box.av, 10.0, rec(9.3), "a")}
          {anel(box.vel, rec(9.3), rec(11.7), "s")}
          {anel(box.dl, rec(11.8), T_ICONES, "d")}
        </div>
      </div>
      <Sequence from={s2f(rec(1.8) - T_TELA)} durationInFrames={20} layout="none"><Audio src={staticFile("sfx/memes/pop.mp3")} volume={0.3} /></Sequence>
      <Sequence from={s2f(rec(9.56) - T_TELA)} durationInFrames={20} layout="none"><Audio src={staticFile("sfx/memes/pop.mp3")} volume={0.25} /></Sequence>
      <Sequence from={s2f(rec(12.13) - T_TELA)} durationInFrames={20} layout="none"><Audio src={staticFile("sfx/memes/pop.mp3")} volume={0.3} /></Sequence>
    </AbsoluteFill>
  );
};

const Offline: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, 0, fps);
  const b = pop(f, 18, fps);
  const itens: [string, string][] = [[IC.carro, "No carro"], [IC.sirene, "No plantão"], [IC.fone, "No fone"]];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 60, right: 60, top: 300, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 118, lineHeight: 0.96, textTransform: "uppercase", color: C.white }}>
        <div style={{ opacity: a, transform: `scale(${0.8 + 0.2 * a})` }}>Baixa <span style={{ color: C.red, fontStyle: "italic" }}>o MP3.</span></div>
        <div style={{ opacity: b, transform: `scale(${0.8 + 0.2 * b})`, marginTop: 14 }}>Ouve <span style={{ color: C.red, fontStyle: "italic" }}>offline.</span></div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", gap: 36 }}>
        {itens.map(([d, t], i) => {
          const s = pop(f, 34 + i * 8, fps);
          return (
            <div key={t} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
              <div style={{ width: 240, height: 240, borderRadius: 120, border: `6px solid ${C.red}`, background: C.box, display: "grid", placeItems: "center", boxShadow: "0 0 40px rgba(227,25,43,.35)" }}><Svg d={d} size={120} /></div>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: C.white, textTransform: "uppercase" }}>{t}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1080, display: "flex", justifyContent: "center", gap: 20, opacity: pop(f, 60, fps) }}>
        {[[IC.baixar, "MP3 no celular"], [IC.offline, "Sem internet"]].map(([d, t]) => (
          <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: 12, fontFamily: MONO, fontWeight: 700, fontSize: 28, letterSpacing: 2, color: C.white, border: `2px solid ${C.red}`, borderRadius: 10, padding: "8px 18px", textTransform: "uppercase" }}><Svg d={d} size={34} color={C.red} sw={2} />{t}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Fim: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, 6, fps);
  const b = pop(f, s2f(1.5), fps);
  const c = pop(f, s2f(3.3), fps);
  const pulse = 1 + Math.sin((f / fps) * Math.PI * 3.2) * 0.035;
  return (
    <AbsoluteFill>
      <Img src={staticFile("fichas-audio/selo.png")} style={{ position: "absolute", left: 390, top: 290, width: 300, height: 300, opacity: a, transform: `scale(${0.7 + 0.3 * a})` }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 650, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 104, lineHeight: 0.95, textTransform: "uppercase", color: C.white, opacity: a }}>Fichas táticas<br /><span style={{ color: C.red, fontStyle: "italic" }}>em áudio</span></div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 900, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 5, color: C.white, textTransform: "uppercase", opacity: b }}>Simulados Operação Aprovação</div>
      <div style={{ position: "absolute", left: 190, top: 1010, width: 700, height: 130, background: C.red, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontFamily: FONT, fontWeight: 900, fontSize: 60, color: C.white, textTransform: "uppercase", opacity: c, transform: `scale(${pulse})`, boxShadow: "0 0 50px rgba(227,25,43,.55)" }}>Link na bio</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1190, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.gray, opacity: c }}>@operacaoaprovacaoconcursos</div>
    </AbsoluteFill>
  );
};

export const FichasAudioVideo: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  // Trilha: -18 dB (≈0,126) sob a voz da ficha; um pouco mais alta no gancho, nos ícones e na chamada.
  const musica = t < T_AUDIO ? 0.22 : t < T_FIM - 1 ? 0.126 : 0.2;
  const ficha = interpolate(t, [T_AUDIO, T_AUDIO + 0.05, T_FIM - 1.2, T_FIM - 0.2], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Fundo />
      <Sequence durationInFrames={s2f(T_TELA)}><Gancho /></Sequence>
      <Sequence from={s2f(T_TELA)} durationInFrames={s2f(T_ICONES - T_TELA)}><Tela /></Sequence>
      <Sequence from={s2f(T_ICONES)} durationInFrames={s2f(T_FIM - T_ICONES)}><Offline /></Sequence>
      <Sequence from={s2f(T_FIM)}><Fim /></Sequence>
      <Legenda />
      <Audio src={staticFile("trilha-fichas-audio.wav")} volume={musica} />
      <Sequence from={s2f(0.3)} layout="none"><Audio src={staticFile(NARR.cenas.h.arquivo)} /></Sequence>
      <Sequence from={s2f(T_AUDIO)} layout="none"><Audio src={staticFile("fichas-audio/ficha-trecho.mp3")} volume={() => ficha} /></Sequence>
      <Sequence from={s2f(T_FIM + 0.3)} layout="none"><Audio src={staticFile(NARR.cenas.fim.arquivo)} /></Sequence>
      <Sequence from={s2f(T_ICONES)} durationInFrames={30} layout="none"><Audio src={staticFile("sfx/memes/whoosh.mp3")} volume={0.3} /></Sequence>
      <Sequence from={s2f(T_FIM)} durationInFrames={40} layout="none"><Audio src={staticFile("sfx/memes/impacto.mp3")} volume={0.3} /></Sequence>
    </AbsoluteFill>
  );
};

export const CapaFichasAudio: React.FC = () => (
  <AbsoluteFill>
    <Fundo />
    <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", justifyContent: "center" }}>
      <div style={{ width: 360, height: 360, borderRadius: 180, border: `10px solid ${C.red}`, background: C.box, display: "grid", placeItems: "center", boxShadow: "0 0 80px rgba(227,25,43,.6)" }}><Svg d={IC.fone} size={200} /></div>
    </div>
    <div style={{ position: "absolute", left: 60, right: 60, top: 820, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 120, lineHeight: 0.95, textTransform: "uppercase", color: C.white }}>Fichas táticas<br /><span style={{ color: C.red, fontStyle: "italic" }}>em áudio</span></div>
    <div style={{ position: "absolute", left: 60, right: 60, top: 1230, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 38, letterSpacing: 4, color: C.white, textTransform: "uppercase" }}>Ouve · baixa o MP3 · offline</div>
  </AbsoluteFill>
);
