// Formato "trava na questão" (o vídeo que o TikTok impulsionou como conteúdo útil): emoji grande + frase curta
// trocando no ritmo da fala do Eduardo, sem legenda palavra a palavra. Serve para:
// - 3 dicas práticas de prova (25–35 s): dica-erro, dica-cebraspe, dica-correcao;
// - o vídeo de lançamento sem cupom (dor de quem compra simulado → solução, com gravações reais da plataforma).
// SEO: a palavra-chave é FALADA nos primeiros segundos e fica ESCRITA no rótulo do topo (o TikTok lê fala, texto e legenda).
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Loop, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, MONO } from "../theme";
import { Selo } from "../components/assets";
import { Narr, Scene, ShortVideo, total, VOICE_DELAY } from "../kit";
import nLanc from "../data/narracao-lancamento.json";
import nErro from "../data/narracao-dica-erro.json";
import nCeb from "../data/narracao-dica-cebraspe.json";
import nCorr from "../data/narracao-dica-correcao.json";
import nErroR from "../data/narracao-erro-reprova.json";

const VERDE = "#2FBF71";
const AMARELO = "#F2C230";
export const DOMINIO = "simuladosoperaçãoaprovação";

type Midia = { src: string; img?: boolean; from?: number; pos?: string };
/** at: palavra da fala ("palavra" ou "palavra#2" para a 2ª ocorrência) ou 0 */
type Beat = { at: string | 0; emoji?: React.ReactNode; txt: string; cor?: string; sfx?: string; chips?: string[]; pill?: string; midia?: Midia };
type Bloco = { voz: string; pad?: number; beats?: Beat[]; tipo?: "cta" | "site" | "comenta" };
type Def = { id: string; narr: Narr; rotulo: string; musica: string; blocos: Bloco[] };

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const palavra = (narr: Narr, voz: string, needle: string) => {
  const [p, nth] = needle.split("#");
  const n = norm(p);
  const exato = p.startsWith("=");
  const alvo = exato ? norm(p.slice(1)) : n;
  const hits = narr.cenas[voz].palavras.filter((w) => (exato ? norm(w.text) === alvo : norm(w.text).startsWith(alvo)));
  const w = hits[(Number(nth) || 1) - 1];
  if (!w) throw new Error(`palavra "${needle}" não encontrada em ${voz}`);
  return Math.max(0, Math.round(w.start * 30) + VOICE_DELAY - 3);
};

const Sfx: React.FC<{ nome: string; at: number; vol?: number; dur?: number }> = ({ nome, at, vol = 0.35, dur = 45 }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/memes/${nome}.mp3`)} volume={vol} /></Sequence>
);

const Rico: React.FC<{ t: string; cor?: string }> = ({ t, cor }) => (
  <>{t.split("*").map((p, i) => <span key={i} style={i % 2 ? { color: cor ?? C.red, fontStyle: "italic" } : undefined}>{p}</span>)}</>
);

const Chips: React.FC<{ chips: string[]; local: number; top: number }> = ({ chips, local, top }) => (
  <div style={{ position: "absolute", left: 70, right: 70, top, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16 }}>
    {chips.map((c, i) => {
      const s = spring({ frame: local - 6 - i * 3, fps: 30, config: { damping: 14, stiffness: 260 } });
      return <div key={c} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.white, border: `3px solid ${C.border}`, background: C.box, borderRadius: 12, padding: "10px 20px", opacity: s, transform: `scale(${0.7 + s * 0.3})` }}>{c}</div>;
    })}
  </div>
);

const Pill: React.FC<{ t: string; s: number; top: number }> = ({ t, s, top }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", opacity: s, transform: `scale(${0.8 + s * 0.2})` }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: t.length > 22 ? 42 : 52, color: "#0b2414", background: VERDE, borderRadius: 14, padding: "12px 30px", letterSpacing: -1 }}>{t}</div>
  </div>
);

/** gravação real da plataforma num quadro de celular */
const Celular: React.FC<{ m: Midia; local: number }> = ({ m, local }) => {
  const s = spring({ frame: local, fps: 30, config: { damping: 15, stiffness: 200 } });
  const W = 630, H = 1120;
  return (
    <div style={{ position: "absolute", left: (1080 - W) / 2, top: 520, width: W, height: H, borderRadius: 40, overflow: "hidden", border: "8px solid #2a2a32", boxShadow: "0 30px 80px rgba(0,0,0,.6)", opacity: s, transform: `translateY(${(1 - s) * 80}px)` }}>
      {m.img ? (
        <Img src={staticFile(m.src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: m.pos ?? "center", transform: `scale(${1.02 + local * 0.0012})` }} />
      ) : (
        <Loop durationInFrames={9999}><OffthreadVideo src={staticFile(m.src)} startFrom={m.from ?? 0} muted playbackRate={0.85} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: m.pos ?? "center" }} /></Loop>
      )}
    </div>
  );
};

const Tela: React.FC<{ b: Beat; local: number }> = ({ b, local }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: local, fps, config: { damping: 12, stiffness: 260, mass: 0.6 } });
  const flutua = Math.sin(local / 8) * 10;
  const tam = b.txt.replace(/\*/g, "").length > 24 ? 84 : 104;
  if (b.midia) {
    return (
      <AbsoluteFill>
        <div style={{ position: "absolute", left: 60, right: 60, top: 250, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: tam > 90 ? 96 : 80, lineHeight: 1.0, letterSpacing: -3, textTransform: "uppercase", color: C.white, opacity: s, transform: `translateY(${(1 - s) * 30}px)` }}>
          {b.emoji ? <span style={{ marginRight: 16 }}>{b.emoji}</span> : null}<Rico t={b.txt} cor={b.cor} />
        </div>
        <Celular m={b.midia} local={local} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 420 + flutua, display: "flex", justifyContent: "center", fontSize: 230, lineHeight: 1, transform: `scale(${0.4 + s * 0.6}) rotate(${(1 - s) * -20}deg)`, filter: "drop-shadow(0 14px 30px rgba(0,0,0,.5))" }}>{b.emoji}</div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 730, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: tam, lineHeight: 1.0, letterSpacing: -3.5, textTransform: "uppercase", color: C.white, opacity: s, transform: `translateY(${(1 - s) * 40}px) scale(${0.92 + s * 0.08})`, textShadow: "0 6px 30px rgba(0,0,0,.6)" }}>
        <Rico t={b.txt} cor={b.cor} />
      </div>
      {b.chips ? <Chips chips={b.chips} local={local} top={1010} /> : null}
      {b.pill ? <Pill t={b.pill} s={spring({ frame: local - 8, fps, config: { damping: 14 } })} top={1000} /> : null}
    </AbsoluteFill>
  );
};

const Beats: React.FC<{ beats: Beat[]; narr: Narr; voz: string }> = ({ beats, narr, voz }) => {
  const f = useCurrentFrame();
  const ats = beats.map((b) => (b.at === 0 ? 0 : palavra(narr, voz, b.at)));
  let i = 0;
  ats.forEach((a, k) => { if (f >= a) i = k; });
  return (
    <>
      <Tela key={i} b={beats[i]} local={f - ats[i]} />
      {beats.map((x, k) => (k > 0 || x.sfx ? <Sfx key={k} nome={x.sfx ?? "whoosh"} at={ats[k]} vol={x.sfx ? 0.35 : 0.25} dur={30} /> : null))}
    </>
  );
};

/** rótulo fixo no topo com a palavra-chave (texto na tela para a busca) */
const Rotulo: React.FC<{ t: string }> = ({ t }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 2, color: AMARELO, border: `2px solid ${AMARELO}55`, borderRadius: 10, padding: "8px 18px", background: "rgba(0,0,0,.35)" }}>{t}</div>
  </div>
);

const Cta: React.FC<{ narr: Narr; voz: string }> = ({ narr, voz }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const segue = palavra(narr, voz, "segue");
  const s1 = spring({ frame: f - 2, fps, config: { damping: 11, stiffness: 240, mass: 0.6 } });
  const s2 = spring({ frame: f - segue, fps, config: { damping: 200, stiffness: 300 } });
  const pulse = f > segue + 8 ? 1 + Math.sin((f - segue) / 5) * 0.03 : 1;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontSize: 200, transform: `scale(${s1}) rotate(${(1 - s1) * -25}deg)` }}>🔖</div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 570, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 100, lineHeight: 1, letterSpacing: -3.5, color: C.white, textTransform: "uppercase", opacity: s1 }}>Salva pra <span style={{ color: C.red, fontStyle: "italic" }}>não esquecer</span></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 840, display: "flex", justifyContent: "center", opacity: s2 }}><Selo size={130} /></div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 1000, height: 120, background: C.red, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 16, fontFamily: FONT, fontWeight: 900, fontSize: 44, letterSpacing: -0.5, color: C.white, opacity: s2, transform: `translateY(${(1 - s2) * 30}px) scale(${pulse})`, boxShadow: "0 0 40px rgba(227,25,43,.5)" }}>SEGUE A OPERAÇÃO APROVAÇÃO 👉</div>
      <Sfx nome="pop" at={2} vol={0.9} dur={20} />
      <Sfx nome="whoosh" at={segue} vol={0.4} />
    </AbsoluteFill>
  );
};

/** final do lançamento: domínio + "comenta a sua banca" */
const Site: React.FC<{ comenta?: boolean }> = ({ comenta }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: comenta ? 99 : f, fps, config: { damping: 13, stiffness: 220 } });
  const c = spring({ frame: comenta ? f : -1, fps, config: { damping: 12, stiffness: 260 } });
  const pulse = 1 + Math.sin(f / 6) * 0.015;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", opacity: s, transform: `scale(${s})` }}><Selo size={210} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 530, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: 6, color: VERDE, opacity: s }}>ACESSE</div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 600, padding: "34px 10px", border: `5px solid ${AMARELO}`, borderRadius: 22, background: "rgba(0,0,0,.45)", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 50, letterSpacing: -1.5, whiteSpace: "nowrap", color: C.white, opacity: s, transform: `scale(${(0.85 + s * 0.15) * pulse})`, boxShadow: `0 0 50px ${AMARELO}44` }}>
        {DOMINIO}<span style={{ color: AMARELO }}>.com.br</span>
      </div>
      <Pill t="✓ PLANO GRATUITO: 1 SIMULADO/MÊS" s={s} top={800} />
      {comenta ? (
        <div style={{ position: "absolute", left: 70, right: 70, top: 1000, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 92, lineHeight: 1, letterSpacing: -3, textTransform: "uppercase", color: C.white, opacity: c, transform: `translateY(${(1 - c) * 40}px)` }}>
          💬 Comenta a <span style={{ color: C.red, fontStyle: "italic" }}>sua banca</span> 👇
        </div>
      ) : null}
      {comenta ? <Sfx nome="pop" at={2} vol={0.8} dur={20} /> : <Sfx nome="ding" at={2} vol={0.35} dur={30} />}
    </AbsoluteFill>
  );
};

const BANCAS = ["CEBRASPE", "FGV", "AOCP", "IDECAN", "IBFC", "FCC", "VUNESP"];

export const DICAS: Def[] = [
  {
    id: "lancamento", narr: nLanc as Narr, rotulo: "SIMULADO PARA CONCURSO POLICIAL", musica: "trilha-lancamento.wav",
    blocos: [
      { voz: "l1", pad: 8, beats: [{ at: 0, emoji: "📈", txt: "Vai bem no *simulado*…", cor: VERDE }, { at: "mal", emoji: "📉", txt: "e mal na *prova?*", sfx: "erro" }] },
      { voz: "l2", beats: [{ at: 0, emoji: "🚔", txt: "Concurso *policial?*", cor: AMARELO }, { at: "problema", emoji: "🤔", txt: "O problema pode ser *o simulado*" }] },
      { voz: "l3", beats: [{ at: 0, emoji: "🧩", txt: "Questão *genérica*" }, { at: "sem", emoji: "🎭", txt: "Sem a cara *da sua banca*" }, { at: "acerta", emoji: "🫠", txt: "Acerta… e *se ilude*" }] },
      { voz: "l4", beats: [{ at: 0, emoji: "📄", txt: "Gabarito seco: *só a letra*" }, { at: "ninguém", emoji: "🪤", txt: "Cadê *a pegadinha?*" }] },
      { voz: "l5", pad: 8, beats: [{ at: 0, emoji: "🔁", txt: "Erra *a mesma coisa*" }, { at: "qual", emoji: "❓", txt: "Qual matéria *te derruba?*", sfx: "erro" }] },
      { voz: "l6", pad: 6, beats: [{ at: 0, emoji: <Selo size={250} />, txt: "Operação *Aprovação*", cor: AMARELO, sfx: "boom" }, { at: "já", emoji: "🟢", txt: "Já está *no ar*", cor: VERDE, sfx: "ding" }] },
      { voz: "l7", beats: [{ at: 0, emoji: "🚔", txt: "Escolhe *o seu concurso*", cor: VERDE }, { at: "simulado", emoji: "🎯", txt: "No estilo *da sua banca*", cor: VERDE, chips: BANCAS }] },
      { voz: "l7b", beats: [{ at: 0, emoji: "🔎", txt: "Não encontrou *o seu?*", cor: AMARELO }, { at: "cadastra", emoji: "📑", txt: "Cadastra *o seu edital*", cor: VERDE, sfx: "ding" }] },
      { voz: "l8", beats: [{ at: 0, emoji: "📚", txt: "*+44 mil* questões", cor: VERDE }, { at: "gabarito", txt: "Gabarito *comentado*", cor: VERDE, midia: { src: "footage/correcao-pegadinha.mp4" } }] },
      { voz: "l9", beats: [{ at: 0, txt: "Imprime *a prova*", cor: VERDE, midia: { src: "footage/marca.mp4" } }, { at: "corrigir", txt: "Corrige pela *câmera*", cor: VERDE, midia: { src: "footage/correcao-camera.mp4" } }] },
      { voz: "l10", beats: [{ at: 0, txt: "Caderno *de Erros*", cor: VERDE, midia: { src: "footage/falhas.mp4" } }, { at: "raio", txt: "*Raio-X* por matéria", cor: VERDE, midia: { src: "site/raio-x.jpg", img: true, pos: "top" } }] },
      { voz: "l11", pad: 8, beats: [{ at: 0, emoji: "🆓", txt: "Plano *gratuito*", cor: VERDE, pill: "1 SIMULADO POR MÊS", sfx: "ding" }] },
      { voz: "l12", tipo: "site", pad: 4 },
      { voz: "l13", tipo: "comenta", pad: 60 },
    ],
  },
  {
    id: "dica-erro", narr: nErro as Narr, rotulo: "QUESTÕES DE CONCURSO POLICIAL", musica: "trilha-dica-erro.wav",
    blocos: [
      { voz: "e1", pad: 10, beats: [{ at: 0, emoji: "😤", txt: "Erra questão *que sabia?*", sfx: "erro" }] },
      { voz: "e2", beats: [{ at: 0, emoji: "🚔", txt: "Concurso *policial*", cor: AMARELO }, { at: "três", emoji: "3️⃣", txt: "Quase sempre é *um destes*" }] },
      { voz: "e3", beats: [{ at: 0, emoji: "1️⃣", txt: "Não leu *o comando*" }, { at: "incorreta", emoji: "📌", txt: "Pedia a *INCORRETA*" }, { at: "marcou", emoji: "🤦", txt: "Marcou a *primeira certa*", sfx: "erro" }] },
      { voz: "e4", beats: [{ at: 0, emoji: "2️⃣", txt: "Palavra *absoluta*" }, { at: "sempre", emoji: "🚨", txt: "Sempre · nunca · *somente*" }, { at: "desconfia", emoji: "🧐", txt: "*Desconfia*", cor: AMARELO }] },
      { voz: "e5", beats: [{ at: 0, emoji: "3️⃣", txt: "Troca *uma palavra* da lei" }, { at: "poderá", emoji: "⚖️", txt: "Poderá → *deverá*" }, { at: "=e", emoji: "🔀", txt: "“E” → *“OU”*" }] },
      { voz: "e6", pad: 12, beats: [{ at: 0, emoji: "⭕", txt: "Circula *o comando*", cor: VERDE, sfx: "ding" }, { at: "palavra", emoji: "🔍", txt: "E a palavra que *muda tudo*", cor: VERDE }] },
      { voz: "e7", tipo: "cta", pad: 60 },
    ],
  },
  {
    id: "dica-cebraspe", narr: nCeb as Narr, rotulo: "CEBRASPE · CERTO OU ERRADO", musica: "trilha-dica-cebraspe.wav",
    blocos: [
      { voz: "c1", pad: 10, beats: [{ at: 0, emoji: "🎲", txt: "Chutar na Cebraspe *tira ponto?*" }] },
      { voz: "c2", beats: [{ at: 0, emoji: "🚔", txt: "PF · PRF · *Cebraspe*", cor: AMARELO }, { at: "errada", emoji: "❌", txt: "1 errada *anula* 1 certa", sfx: "erro" }] },
      { voz: "c3", pad: 8, beats: [{ at: 0, emoji: "🧮", txt: "10 certas − 10 erradas" }, { at: "nota", emoji: "0️⃣", txt: "Nota *ZERO*", sfx: "boom" }] },
      { voz: "c4", pad: 6, beats: [{ at: 0, emoji: "⬜", txt: "Em branco: *zero*", cor: AMARELO }] },
      { voz: "c5", beats: [{ at: 0, emoji: "🎯", txt: "Mais chance de acertar? *Marca*", cor: VERDE, sfx: "ding" }, { at: "chute", emoji: "🙈", txt: "Chute no escuro: *em branco*" }] },
      { voz: "c6", pad: 12, beats: [{ at: 0, emoji: "📄", txt: "Confere *no seu edital*", cor: AMARELO }] },
      { voz: "c7", tipo: "cta", pad: 60 },
    ],
  },
  {
    id: "dica-correcao", narr: nCorr as Narr, rotulo: "COMO CORRIGIR SIMULADO", musica: "trilha-dica-correcao.wav",
    blocos: [
      { voz: "r1", pad: 8, beats: [{ at: 0, emoji: "📊", txt: "Só olhou *a nota?*" }, { at: "desperdiçou", emoji: "🗑️", txt: "Desperdiçou *o simulado*", sfx: "erro" }] },
      { voz: "r2", beats: [{ at: 0, emoji: "✅", txt: "Corrige em *3 passos*", cor: VERDE, sfx: "ding" }] },
      { voz: "r3", beats: [{ at: 0, emoji: "1️⃣", txt: "Separa *os erros*" }, { at: "não", emoji: "🗂️", txt: "Não sabia · errou · *chutou*" }] },
      { voz: "r4", pad: 6, beats: [{ at: 0, emoji: "🎲", txt: "Acerto no chute = *erro*", sfx: "erro" }] },
      { voz: "r5", beats: [{ at: 0, emoji: "2️⃣", txt: "1 erro = *1 linha*" }, { at: "caderno", emoji: "📒", txt: "Seu *caderno de erros*", cor: VERDE }] },
      { voz: "r6", pad: 12, beats: [{ at: 0, emoji: "3️⃣", txt: "Refaz as erradas" }, { at: "semana", emoji: "⏳", txt: "*7 dias* depois", cor: VERDE, sfx: "ding" }] },
      { voz: "r7", tipo: "cta", pad: 60 },
    ],
  },
  {
    id: "erro-reprova", narr: nErroR as Narr, rotulo: "CONCURSO POLICIAL · CADERNO DE ERROS", musica: "trilha-erro-reprova.wav",
    blocos: [
      { voz: "x1", pad: 6, beats: [{ at: 0, emoji: "😬", txt: "O erro que *reprova*" }, { at: "policial", emoji: "🚔", txt: "em concurso *policial*", cor: AMARELO }] },
      { voz: "x2", beats: [{ at: 0, emoji: "🔁", txt: "Errar *de novo*" }, { at: "simulado", emoji: "📝", txt: "o que já errou *no simulado*" }] },
      { voz: "x3", pad: 6, beats: [{ at: 0, emoji: "👀", txt: "Vê o gabarito, *entende*", cor: VERDE }, { at: "prova", emoji: "📄", txt: "Na prova *cai igual*" }, { at: "erra", emoji: "💀", txt: "E *erra de novo*", sfx: "erro" }] },
      { voz: "x4", beats: [{ at: 0, txt: "Cada erro → *Caderno de Erros*", cor: VERDE, midia: { src: "footage/falhas.mp4" } }] },
      { voz: "x5", beats: [{ at: 0, txt: "Modo Redenção: *até dominar*", cor: VERDE, midia: { src: "footage/redencao.mp4" } }] },
      { voz: "x6", beats: [{ at: 0, txt: "*Raio-X* por matéria", cor: VERDE, midia: { src: "site/raio-x.jpg", img: true, pos: "top" } }] },
      { voz: "x7", pad: 6, beats: [{ at: 0, emoji: "🆓", txt: "Plano *gratuito*", cor: VERDE, pill: "1 SIMULADO POR MÊS", sfx: "ding" }] },
      { voz: "x8", tipo: "site", pad: 40 },
    ],
  },
];

export const cenasDica = (d: Def): Scene[] =>
  d.blocos.map((b) => ({ id: b.voz, voz: b.voz, frames: Math.ceil(d.narr.cenas[b.voz].duracao * 30) + VOICE_DELAY + (b.pad ?? 4) + 4 }));
export const totalDica = (d: Def) => total(cenasDica(d));

export const dicaVideo = (d: Def): React.FC => () => {
  const blocos = Object.fromEntries(d.blocos.map((b) => [b.voz, b]));
  return (
    <ShortVideo
      scenes={cenasDica(d)}
      narr={d.narr}
      keys={[]}
      legenda={false}
      marcaY={1700}
      musica={d.musica}
      render={(id) => {
        const b = blocos[id];
        const corpo = b.tipo === "cta" ? <Cta narr={d.narr} voz={b.voz} />
          : b.tipo === "site" ? <Site />
          : b.tipo === "comenta" ? <Site comenta />
          : <Beats beats={b.beats ?? []} narr={d.narr} voz={b.voz} />;
        return (
          <AbsoluteFill>
            {b.tipo ? null : <Rotulo t={d.rotulo} />}
            {corpo}
          </AbsoluteFill>
        );
      }}
    />
  );
};
