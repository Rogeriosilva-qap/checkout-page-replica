// VERSÃO NARRADA (gerada a partir de DepoimentoTiago.tsx; narração em todas as cenas, ~35 s).
// Reel de depoimento: mensagem de um aluno pelo Direct → "a gente ouviu" → PRF e PF na plataforma.
// Privacidade: o print original NÃO é usado. A mensagem é recriada como card de chat, só com o primeiro nome
// ("Tiago") e o rótulo "Aluno – concurseiro": sem @, sem foto, sem sobrenome. Publicar só depois da autorização dele.
// Paleta do perfil (preto/vermelho/branco); o dourado aparece só dentro da gravação real da plataforma.
// Gravações: conta de teste, viewport 390×844 @2x. tela-ra = /edital-verticalizado/prf-policial (rolagem);
// tela-rb = /questoes, tópico Habilitação da PRF (Cebraspe, Certo/Errado).
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-depoimento-narrado.json";
import { C, FONT, MONO } from "../theme";

const FPS = 30;
export const TOTAL_DEPOIMENTO_NARRADO = Math.round(35.5 * FPS);
const NARR = narrJson as { cenas: Record<string, { arquivo: string; duracao: number }> };
const s2f = (s: number) => Math.round(s * FPS);
const pop = (f: number, at: number, fps: number) => spring({ frame: f - at, fps, config: { damping: 14, stiffness: 220 } });

const T_DEP = 2.2;
const T_PEDIDO = 15.9;
const T_OUVIU = 18.6;
const T_TELA = 20.0;
const T_RB = 22.79;
const T_PF = 27.0;
const T_FIM = 30.9;
// Trechos das gravações usados (segundos da gravação).
const RA_IN = 0.8;
const RB_IN = 1.0;
const rb = (t: number) => T_RB + (t - RB_IN);
// Narração completa: [cena, início em segundos].
const VOZ: [string, number][] = [["h", 0.3], ["dep", T_DEP], ["ped", T_PEDIDO + 0.1], ["o", T_OUVIU + 0.1], ["prf", 20.2], ["pf", T_PF + 0.1], ["fim", T_FIM + 0.2]];

/** Blocos do depoimento (trechos fiéis à mensagem). **trecho** = destaque. */
const BLOCOS: { de: number; ate: number; texto: string }[] = [
  { de: 4.55, ate: 9.1, texto: "Gostaria de **parabenizar e agradecer** a vocês pela iniciativa, pelo trabalho e pela dedicação na construção dessa plataforma." },
  { de: 9.4, ate: 12.85, texto: "É muito bom ver um projeto que busca **ajudar os candidatos a se prepararem melhor** para os concursos públicos." },
  { de: 13.2, ate: 15.4, texto: "[…] Sucesso no projeto e obrigado pelo excelente trabalho!" },
];
const PEDIDO = "[…] além de **PRF, Polícia Federal** […]";

const limpo = (s: string) => s.replace(/\*\*/g, "");
export const CUES: { from: number; to: number; text: string }[] = [
  { from: 0.4, to: 2.9, text: "Vocês pediram." },
  { from: BLOCOS[0].de, to: BLOCOS[1].de, text: limpo(BLOCOS[0].texto) },
  { from: BLOCOS[1].de, to: BLOCOS[2].de, text: limpo(BLOCOS[1].texto) },
  { from: BLOCOS[2].de, to: T_PEDIDO, text: limpo(BLOCOS[2].texto) },
  { from: T_PEDIDO, to: T_OUVIU, text: limpo(PEDIDO) },
  { from: T_OUVIU, to: T_TELA, text: "A gente ouviu." },
  { from: T_TELA, to: T_RB, text: "PRF: fichas em 100% do edital." },
  { from: T_RB, to: T_PF, text: "+200 questões novas estilo Cebraspe." },
  { from: T_PF, to: T_FIM, text: "Polícia Federal: Agente, Escrivão e Delegado já na plataforma." },
  { from: T_FIM + 0.3, to: T_FIM + 1.4, text: "Manda seu pedido no Direct." },
  { from: T_FIM + 1.4, to: 30, text: "Link na bio." },
];

const Svg: React.FC<{ d: string; size: number; color?: string; sw?: number }> = ({ d, size, color = "#fff", sw = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: d }} />
);
const IC = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  msg: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
};

const Fundo: React.FC<{ tag?: string }> = ({ tag = "// MENSAGEM DE ALUNO" }) => (
  <>
    <AbsoluteFill style={{ backgroundColor: C.bg }} />
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px", opacity: 0.6 }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, rgba(227,25,43,.14), transparent 55%)" }} />
    {[[40, 120, "tl"], [40, 120, "tr"], [40, 1500, "bl"], [40, 1500, "br"]].map(([x, y, k]) => {
      const right = String(k).includes("r"), bottom = String(k).includes("b");
      return <div key={k as string} style={{ position: "absolute", [right ? "right" : "left"]: x, top: y, width: 64, height: 64, [right ? "borderRight" : "borderLeft"]: "5px solid " + C.red, [bottom ? "borderBottom" : "borderTop"]: "5px solid " + C.red } as React.CSSProperties} />;
    })}
    <Img src={staticFile("depoimento/selo.png")} style={{ position: "absolute", left: 120, top: 150, width: 84, height: 84 }} />
    <div style={{ position: "absolute", right: 120, top: 176, fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: C.red }}>{tag}</div>
  </>
);

/** Texto com **destaques** revelado palavra a palavra (p = 0..1). */
const Revela: React.FC<{ texto: string; p: number }> = ({ texto, p }) => {
  const partes = texto.split("**");
  const palavras: { w: string; hl: boolean }[] = [];
  partes.forEach((parte, i) => parte.split(/(\s+)/).filter((w) => w.trim()).forEach((w) => palavras.push({ w, hl: i % 2 === 1 })));
  const n = palavras.length;
  return (
    <>
      {palavras.map((x, i) => {
        const o = Math.max(0, Math.min(1, p * (n + 2) - i));
        const prox = palavras[i + 1];
        const juntaHl = x.hl && prox?.hl;
        return (
          <React.Fragment key={i}>
            <span style={{ opacity: o, ...(x.hl ? { background: C.red, color: C.white, fontWeight: 800, padding: "0 6px", margin: "0 -6px", borderRadius: 4, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" } : {}) }}>{x.w}{juntaHl ? " " : ""}</span>
            {!juntaHl && i < n - 1 ? " " : ""}
          </React.Fragment>
        );
      })}
    </>
  );
};

const Cabecalho: React.FC = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 22, paddingBottom: 22, borderBottom: "2px solid #2A2A32" }}>
    <div style={{ width: 84, height: 84, borderRadius: 42, background: "#2A2A32", border: `3px solid ${C.red}`, display: "grid", placeItems: "center", fontFamily: FONT, fontWeight: 900, fontSize: 42, color: C.white }}>T</div>
    <div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: C.white, lineHeight: 1.1 }}>Tiago</div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: 2, color: C.gray, textTransform: "uppercase" }}>Aluno – concurseiro</div>
    </div>
    <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10, fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: 2, color: C.gray, textTransform: "uppercase" }}><Svg d={IC.msg} size={30} color={C.gray} />Direct</div>
  </div>
);

const Balao: React.FC<{ children: React.ReactNode; o: number; size?: number }> = ({ children, o, size = 45 }) => (
  <div style={{ alignSelf: "flex-start", maxWidth: "94%", background: "#24242B", borderRadius: "8px 28px 28px 28px", padding: "20px 28px", fontFamily: FONT, fontWeight: 500, fontSize: size, lineHeight: 1.32, color: C.white, opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>{children}</div>
);

const Titulo: React.FC<{ children: React.ReactNode; s: number; top?: number }> = ({ children, s, top = 236 }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 116, lineHeight: 0.95, textTransform: "uppercase", color: C.white, opacity: s, transform: `scale(${1.25 - 0.25 * s})` }}>{children}</div>
);

const Depoimento: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const card = pop(f, 6, fps);
  const pedido = t >= T_PEDIDO;
  const tPed = pop(f, s2f(T_PEDIDO), fps);
  const ouviu = t >= T_OUVIU;
  const sOuviu = pop(f, s2f(T_OUVIU), fps);
  const sPed = pop(f, 0, fps);
  const saida = interpolate(t, [T_PEDIDO - 0.35, T_PEDIDO], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      {!ouviu ? <Titulo s={sPed}>Vocês<br /><span style={{ color: C.red, fontStyle: "italic" }}>pediram.</span></Titulo>
        : <Titulo s={sOuviu}>A gente<br /><span style={{ color: C.red, fontStyle: "italic" }}>ouviu.</span></Titulo>}
      <div style={{ position: "absolute", left: 60, right: 60, top: 500, background: C.box, border: "2px solid #2A2A32", borderRadius: 30, padding: "30px 32px 36px", boxShadow: "0 30px 90px rgba(0,0,0,.6)", opacity: card, transform: `translateY(${(1 - card) * 120}px)` }}>
        <Cabecalho />
        {!pedido ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 20, marginTop: 28, opacity: saida }}>
            {BLOCOS.map((b, i) => {
              const p = interpolate(t, [b.de, b.ate], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const o = interpolate(t, [b.de - 0.2, b.de + 0.15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return t >= b.de - 0.2 ? <Balao key={i} o={o}><Revela texto={b.texto} p={p} /></Balao> : null;
            })}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 26, marginTop: 34 }}>
            <Balao o={tPed} size={58}><Revela texto={PEDIDO} p={interpolate(t, [T_PEDIDO + 0.2, T_PEDIDO + 2.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /></Balao>
          </div>
        )}
      </div>
      {ouviu ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1020, display: "flex", justifyContent: "center", gap: 26 }}>
          {["PRF", "Polícia Federal"].map((x, i) => {
            const s = pop(f, s2f(T_OUVIU + 0.6 + i * 0.35), fps);
            return (
              <div key={x} style={{ display: "flex", alignItems: "center", gap: 14, background: C.box, border: `4px solid ${C.red}`, borderRadius: 16, padding: "16px 30px", fontFamily: FONT, fontWeight: 900, fontSize: 50, color: C.white, textTransform: "uppercase", opacity: s, transform: `scale(${0.7 + 0.3 * s})`, boxShadow: "0 0 40px rgba(227,25,43,.35)" }}>
                <Svg d={IC.check} size={50} color={C.red} sw={3.2} />{x}
              </div>
            );
          })}
        </div>
      ) : null}
      {ouviu ? <div style={{ position: "absolute", left: 0, right: 0, top: 1170, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: 5, color: C.white, textTransform: "uppercase", opacity: pop(f, s2f(T_OUVIU + 1.4), fps) }}>Já na plataforma</div> : null}
    </AbsoluteFill>
  );
};

/** Celular com as gravações reais. Coordenadas em px CSS (390 de largura). */
const PW = 470;
const K = PW / 390;
const PX = (1080 - PW) / 2;
const PY = 340;
const PH = 844 * K;
const box = { certo: { x: 33, y: 481.4, w: 324, h: 48 }, resp: { x: 33, y: 601.4, w: 123.1, h: 40 } };

const Tela: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS + T_TELA;
  const ent = pop(f, 0, fps);
  const anel = (b: { x: number; y: number; w: number; h: number }, de: number, ate: number, key: string) => {
    const o = interpolate(t, [de, de + 0.2, ate - 0.2, ate], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const m = 9;
    return <div key={key} style={{ position: "absolute", left: (b.x - m) * K, top: (b.y - m) * K, width: (b.w + 2 * m) * K, height: (b.h + 2 * m) * K, borderRadius: 16, border: `5px solid ${C.red}`, boxShadow: "0 0 24px rgba(227,25,43,.8)", opacity: o, transform: `scale(${1 + 0.03 * Math.sin((t - de) * 10)})` }} />;
  };
  const rotulos: [number, number, string][] = [
    [T_TELA, T_RB, "PRF: fichas em 100% do edital"],
    [T_RB, T_PF + 0.1, "+200 questões novas estilo Cebraspe"],
  ];
  const rot = rotulos.find(([a, b]) => t >= a && t < b);
  const rs = rot ? pop(f, s2f(rot[0] - T_TELA), fps) : 0;
  const naRa = t < T_RB;
  return (
    <AbsoluteFill>
      {rot ? <div style={{ position: "absolute", left: 70, right: 70, top: 150, textAlign: "center", opacity: rs, transform: `translateY(${(1 - rs) * -20}px)` }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, lineHeight: 1.28, textTransform: "uppercase", color: C.white, background: C.red, borderRadius: 12, padding: "2px 22px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{rot[2]}</span>
      </div> : null}
      <div style={{ position: "absolute", left: PX, top: PY, width: PW, height: PH * 0.985, overflow: "hidden", borderRadius: 36, border: "5px solid #2A2A32", boxShadow: "0 30px 90px rgba(0,0,0,.7), 0 0 0 2px rgba(227,25,43,.35)", opacity: ent, transform: `scale(${0.92 + 0.08 * ent})` }}>
        {naRa ? (
          <OffthreadVideo src={staticFile("depoimento/tela-ra.mp4")} startFrom={s2f(RA_IN)} muted style={{ width: PW, height: PH }} />
        ) : (
          <Sequence from={s2f(T_RB - T_TELA)} layout="none">
            <OffthreadVideo src={staticFile("depoimento/tela-rb.mp4")} startFrom={s2f(RB_IN)} muted style={{ width: PW, height: PH }} />
          </Sequence>
        )}
        {anel(box.certo, rb(1.0), rb(2.0), "c")}
        {anel(box.resp, rb(1.85), rb(3.0), "r")}
      </div>
      <Sequence from={s2f(rb(1.205) - T_TELA)} durationInFrames={20} layout="none"><Audio src={staticFile("sfx/memes/pop.mp3")} volume={0.25} /></Sequence>
      <Sequence from={s2f(rb(2.025) - T_TELA)} durationInFrames={20} layout="none"><Audio src={staticFile("sfx/memes/pop.mp3")} volume={0.25} /></Sequence>
      <Sequence from={s2f(rb(3.9) - T_TELA)} durationInFrames={30} layout="none"><Audio src={staticFile("sfx/memes/ding.mp3")} volume={0.22} /></Sequence>
    </AbsoluteFill>
  );
};

const Pf: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, 0, fps);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 60, right: 60, top: 380, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 118, lineHeight: 0.95, textTransform: "uppercase", color: C.white, opacity: a, transform: `scale(${0.8 + 0.2 * a})` }}>Polícia<br /><span style={{ color: C.red, fontStyle: "italic" }}>Federal</span></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 680, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        {["Agente", "Escrivão", "Delegado"].map((x, i) => {
          const s = pop(f, 6 + i * 5, fps);
          return <div key={x} style={{ width: 620, textAlign: "center", background: C.box, border: `4px solid ${C.red}`, borderRadius: 16, padding: "18px 0", fontFamily: FONT, fontWeight: 900, fontSize: 60, color: C.white, textTransform: "uppercase", opacity: s, transform: `translateX(${(1 - s) * (i % 2 ? 80 : -80)}px)` }}>{x}</div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 38, letterSpacing: 6, color: C.white, textTransform: "uppercase", opacity: pop(f, 24, fps) }}>Já na plataforma</div>
    </AbsoluteFill>
  );
};

const Fim: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, 4, fps);
  const b = pop(f, s2f(0.9), fps);
  const c = pop(f, s2f(1.4), fps);
  const pulse = 1 + Math.sin((f / fps) * Math.PI * 3.2) * 0.035;
  return (
    <AbsoluteFill>
      <Img src={staticFile("depoimento/selo.png")} style={{ position: "absolute", left: 420, top: 300, width: 240, height: 240, opacity: a, transform: `scale(${0.7 + 0.3 * a})` }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 580, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 100, lineHeight: 0.95, textTransform: "uppercase", color: C.white, opacity: a }}>Manda seu<br />pedido<br /><span style={{ color: C.red, fontStyle: "italic" }}>no Direct</span></div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 890, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 5, color: C.white, textTransform: "uppercase", opacity: b }}>Simulados Operação Aprovação</div>
      <div style={{ position: "absolute", left: 190, top: 985, width: 700, height: 130, background: C.red, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 60, color: C.white, textTransform: "uppercase", opacity: c, transform: `scale(${pulse})`, boxShadow: "0 0 50px rgba(227,25,43,.55)" }}>Link na bio</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.gray, opacity: c }}>@operacaoaprovacaoconcursos</div>
    </AbsoluteFill>
  );
};

export const DepoimentoTiagoNarradoVideo: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const musica = 0.12 * interpolate(t, [34.5, 35.5], [1, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={s2f(T_TELA)}><Fundo /></Sequence>
      <Sequence from={s2f(T_TELA)} durationInFrames={s2f(T_PF - T_TELA)}><Fundo tag="// A GENTE OUVIU" /></Sequence>
      <Sequence from={s2f(T_PF)}><Fundo tag="// NOVO" /></Sequence>
      <Sequence durationInFrames={s2f(T_TELA)}><Depoimento /></Sequence>
      <Sequence from={s2f(T_TELA)} durationInFrames={s2f(T_PF - T_TELA)}><Tela /></Sequence>
      <Sequence from={s2f(T_PF)} durationInFrames={s2f(T_FIM - T_PF)}><Pf /></Sequence>
      <Sequence from={s2f(T_FIM)}><Fim /></Sequence>
      <Audio src={staticFile("trilha-depoimento-narrado.wav")} volume={() => musica} />
      {VOZ.map(([k, at]) => <Sequence key={k} from={s2f(at)} layout="none"><Audio src={staticFile(NARR.cenas[k].arquivo)} /></Sequence>)}
      {BLOCOS.map((b) => <Sequence key={b.de} from={s2f(b.de - 0.2)} durationInFrames={20} layout="none"><Audio src={staticFile("sfx/memes/pop.mp3")} volume={0.12} /></Sequence>)}
      <Sequence from={s2f(T_PEDIDO)} durationInFrames={20} layout="none"><Audio src={staticFile("sfx/memes/pop.mp3")} volume={0.18} /></Sequence>
      {[T_OUVIU, T_TELA, T_PF].map((x) => <Sequence key={x} from={s2f(x)} durationInFrames={30} layout="none"><Audio src={staticFile("sfx/memes/whoosh.mp3")} volume={0.22} /></Sequence>)}
      <Sequence from={s2f(T_FIM)} durationInFrames={40} layout="none"><Audio src={staticFile("sfx/memes/impacto.mp3")} volume={0.25} /></Sequence>
    </AbsoluteFill>
  );
};

const CapaDepoimentoTiago: React.FC = () => (
  <AbsoluteFill>
    <Fundo />
    <div style={{ position: "absolute", left: 60, right: 60, top: 290, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 92, lineHeight: 1, textTransform: "uppercase", color: C.white }}>Vocês pediram.<br /><span style={{ color: C.red, fontStyle: "italic" }}>A gente ouviu.</span></div>
    <div style={{ position: "absolute", left: 60, right: 60, top: 540, background: C.box, border: "2px solid #2A2A32", borderRadius: 30, padding: "30px 32px 36px", boxShadow: "0 30px 90px rgba(0,0,0,.6)" }}>
      <Cabecalho />
      <div style={{ display: "flex", flexDirection: "column", gap: 20, marginTop: 28 }}>
        <Balao o={1}><Revela texto={BLOCOS[0].texto} p={1} /></Balao>
        <Balao o={1} size={50}><Revela texto={PEDIDO} p={1} /></Balao>
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1230, display: "flex", justifyContent: "center", gap: 26 }}>
      {["PRF", "Polícia Federal"].map((x) => (
        <div key={x} style={{ display: "flex", alignItems: "center", gap: 14, background: C.box, border: `4px solid ${C.red}`, borderRadius: 16, padding: "14px 28px", fontFamily: FONT, fontWeight: 900, fontSize: 46, color: C.white, textTransform: "uppercase" }}><Svg d={IC.check} size={46} color={C.red} sw={3.2} />{x}</div>
      ))}
    </div>
  </AbsoluteFill>
);
