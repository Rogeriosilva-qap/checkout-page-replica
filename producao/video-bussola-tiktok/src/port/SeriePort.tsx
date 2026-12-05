// Série "Questão de português" (crase, concordância, vírgula): vídeo da questão (10 s) + vídeo do gabarito comentado.
// Mesmo formato da Questão do Dia de regência, que foi o post com melhor desempenho. Questões de treino elaboradas pela Operação Aprovação.
import React from "react";
import { AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, MONO } from "../theme";
import { Mono, TermBox, useSpring } from "../components/ui";
import { Selo } from "../components/assets";
import { ShortVideo, wordAt } from "../kit";
import { PLAT_A, QPort, QUESTOES, scenesGabarito, scenesQuestao } from "./serie-data";

const HANDLE = "@operacaoaprovacaoconcursos";
const HORARIO = "19h";
const GREEN = "#22B35E";

const Label: React.FC<{ t: string; top?: number }> = ({ t, top = 200 }) => (
  <Mono size={28} color={C.red} style={{ position: "absolute", left: 80, top, opacity: useSpring(1) }}>{t}</Mono>
);

const Stopwatch: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <circle cx="32" cy="36" r="22" fill="none" stroke={C.red} strokeWidth="5" />
    <path d="M26 6h12M32 6v8M48 18l4-4" stroke={C.red} strokeWidth="5" strokeLinecap="round" />
    <path d="M32 36V24" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
  </svg>
);

const Enunciado: React.FC<{ q: QPort; top: number; size: number; hl: boolean }> = ({ q, top, size, hl }) => (
  <TermBox style={{ position: "absolute", left: 80, top, width: 860, padding: "28px 30px" }}>
    <Mono size={20} color={C.gray}>QUESTÃO DE TREINO · LÍNGUA PORTUGUESA · {q.tema}</Mono>
    <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.3, color: C.white, marginTop: 12 }}>
      {q.enun[0]}
      <span style={{ background: hl ? C.red : "transparent", padding: "0 8px", borderRadius: 4, fontWeight: 900 }}>{q.enun[1]}</span>
      {q.enun[2]}
    </div>
  </TermBox>
);

const Alt: React.FC<{ l: string; t: string; top: number; left?: number; w?: number; h?: number; on?: boolean; state?: "certa" | "errada" | null; fs?: number }> = ({ l, t, top, left = 80, w = 860, h = 92, on = true, state = null, fs }) => {
  const bg = state === "certa" ? GREEN : state === "errada" ? "rgba(227,25,43,.18)" : C.box;
  const bd = state === "certa" ? GREEN : state === "errada" ? C.red : C.border;
  const size = fs ?? (t.length > 31 ? 34 : 38);
  return (
    <div style={{ position: "absolute", left, top, width: w, height: h, display: "flex", alignItems: "center", gap: 20, padding: "0 24px", background: bg, border: `3px solid ${bd}`, borderRadius: 10, opacity: on ? 1 : 0, transform: `translateX(${on ? 0 : -30}px)` }}>
      <span style={{ width: 54, height: 54, flex: "none", borderRadius: 27, border: `3px solid ${state === "certa" ? "#fff" : C.red}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.white }}>{l}</span>
      <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.15, color: C.white, letterSpacing: -0.5 }}>{t}</span>
      {state === "certa" ? <span style={{ marginLeft: "auto", fontFamily: FONT, fontWeight: 900, fontSize: 44, color: "#fff" }}>✓</span> : null}
      {state === "errada" ? <span style={{ marginLeft: "auto", fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.red }}>✕</span> : null}
    </div>
  );
};

// ---------------- VÍDEO 1: QUESTÃO ----------------
const Abertura: React.FC<{ q: QPort }> = ({ q }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = wordAt(q.narr, "q1", "voce", 50);
  const s = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 300, mass: 0.6 } });
  return (
    <AbsoluteFill>
      <Label t="// PORTUGUÊS · VALE PARA TODAS AS CARREIRAS" top={230} />
      <div style={{ position: "absolute", left: 80, top: 290, fontFamily: FONT, fontWeight: 900, fontSize: 104, lineHeight: 0.95, letterSpacing: -4, color: C.white, opacity: useSpring(2) }}>
        {q.abre[0]}<br /><span style={{ color: C.red, fontStyle: "italic" }}>{q.abre[1]}</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", flexDirection: "column", alignItems: "center", opacity: f >= at ? 1 : 0, transform: `scale(${interpolate(s, [0, 1], [1.6, 1])})` }}>
        <Stopwatch size={200} />
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 92, letterSpacing: -3, color: C.white, marginTop: 10 }}>VOCÊ TEM <span style={{ color: C.red }}>10s</span></div>
      </div>
    </AbsoluteFill>
  );
};

const Questao: React.FC<{ q: QPort }> = ({ q }) => {
  const f = useCurrentFrame();
  const hl = f >= wordAt(q.narr, "q2", q.hlNeedle, 30);
  const ws = q.narr.cenas.q2?.palavras ?? [];
  const altAt = q.alts.map(([l], i) => {
    const w = ws.find((p) => p.text.replace(/[^A-Za-z]/g, "") === l && p.text.includes(":"));
    return w ? Math.round(w.start * 30) + 3 : 120 + i * 60;
  });
  return (
    <AbsoluteFill>
      <Label t="// RESPONDA EM 10 SEGUNDOS" />
      <Enunciado q={q} top={260} size={38} hl={hl} />
      {q.alts.map(([l, t], i) => (
        <Alt key={l} l={l} t={t} top={700 + i * 108} on={f >= altAt[i]} />
      ))}
    </AbsoluteFill>
  );
};

const Timer: React.FC<{ q: QPort; frames: number }> = ({ q, frames }) => {
  const f = useCurrentFrame();
  const n = Math.max(1, Math.ceil((frames - f) / 30));
  const frac = 1 - f / frames;
  const R = 150;
  const circ = 2 * Math.PI * R;
  const pulse = 1 + Math.max(0, 1 - (f % 30) / 8) * 0.06;
  const urg = n <= 3;
  return (
    <AbsoluteFill>
      <Enunciado q={q} top={200} size={30} hl />
      {q.alts.map(([l, t], i) => (
        <Alt key={l} l={l} t={t} top={600 + Math.floor(i / 2) * 116} left={80 + (i % 2) * 440} w={420} h={104} fs={25} />
      ))}
      <div style={{ position: "absolute", left: 540 - R - 20, top: 850, width: (R + 20) * 2, height: (R + 20) * 2, transform: `scale(${pulse})` }}>
        <svg width={(R + 20) * 2} height={(R + 20) * 2}>
          <circle cx={R + 20} cy={R + 20} r={R} fill={C.box} stroke={C.border} strokeWidth={18} />
          <circle cx={R + 20} cy={R + 20} r={R} fill="none" stroke={urg ? C.red : "#fff"} strokeWidth={18} strokeDasharray={circ} strokeDashoffset={circ * (1 - frac)} transform={`rotate(-90 ${R + 20} ${R + 20})`} strokeLinecap="round" />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 170, letterSpacing: -6, color: urg ? C.red : C.white }}>{n}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1320, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 60, letterSpacing: -1.5, color: C.white, WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>
        COMENTA <span style={{ color: C.red }}>A, B, C</span> OU <span style={{ color: C.red }}>D</span> 👇
      </div>
      {Array.from({ length: 10 }, (_, i) => (
        <Sequence key={i} from={i * 30} durationInFrames={10}><Audio src={staticFile("sfx/tick.wav")} volume={0.8} /></Sequence>
      ))}
      <Sequence from={frames - 4} durationInFrames={25}><Audio src={staticFile("sfx/fim.wav")} volume={0.5} /></Sequence>
    </AbsoluteFill>
  );
};

const FollowBtn: React.FC<{ at: number; top: number }> = ({ at, top }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 200, stiffness: 300 } });
  const pulse = f > at + 8 ? 1 + Math.sin(((f - at) / fps) * Math.PI * 3.2) * 0.03 : 1;
  return (
    <div style={{ position: "absolute", left: 80, top, width: 860, opacity: s, transform: `translateY(${(1 - s) * 30}px) scale(${pulse})` }}>
      <div style={{ height: 120, background: C.red, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontFamily: FONT, fontWeight: 900, fontSize: 56, letterSpacing: -1.5, color: C.white, boxShadow: "0 0 40px rgba(227,25,43,.5)" }}>
        + SEGUIR O PERFIL
      </div>
      <Mono size={30} color={C.white} style={{ textAlign: "center", marginTop: 16 }}>{HANDLE}</Mono>
    </div>
  );
};

const CtaQuestao: React.FC<{ q: QPort }> = ({ q }) => {
  const f = useCurrentFrame();
  const segue = wordAt(q.narr, "q3", "segue", 90);
  const hora = useSpring(wordAt(q.narr, "q3", "gabarito", 30));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, display: "flex", justifyContent: "center", opacity: useSpring(0) }}><Selo size={170} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, textAlign: "center", opacity: hora, transform: `scale(${0.9 + hora * 0.1})` }}>
        <Mono size={32} color={C.gray}>GABARITO COMENTADO</Mono>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 190, letterSpacing: -8, lineHeight: 1, color: C.white }}>
          ÀS <span style={{ color: C.red, fontStyle: "italic" }}>{HORARIO}</span>
        </div>
        <Mono size={28} color={C.white} style={{ marginTop: 10 }}>comentário + pegadinha da banca</Mono>
      </div>
      <FollowBtn at={segue} top={860} />
      <Mono size={30} color={C.white} style={{ position: "absolute", left: 0, right: 0, top: 1110, textAlign: "center", opacity: f > 10 ? 1 : 0 }}>
        e comenta a sua resposta 👇
      </Mono>
      <div style={{ position: "absolute", left: 80, top: 1460, width: 860, textAlign: "center", fontFamily: MONO, fontSize: 18, color: C.gray }}>
        Questão de treino elaborada pela Operação Aprovação.
      </div>
    </AbsoluteFill>
  );
};

const questaoVideo = (q: QPort): React.FC => () => (
  <ShortVideo
    scenes={scenesQuestao(q)}
    narr={q.narr}
    keys={q.keysQ}
    musica={`trilha-port-${q.id}-q.wav`}
    render={(id, frames) => (id === "abertura" ? <Abertura q={q} /> : id === "questao" ? <Questao q={q} /> : id === "timer" ? <Timer q={q} frames={frames} /> : <CtaQuestao q={q} />)}
  />
);

// ---------------- VÍDEO 2: GABARITO COMENTADO ----------------
const altText = (q: QPort, l: string) => q.alts.find(([x]) => x === l)?.[1] ?? "";

const GGancho: React.FC<{ q: QPort }> = ({ q }) => {
  const f = useCurrentFrame();
  const x = f >= wordAt(q.narr, "g1", "caiu", 30);
  return (
    <AbsoluteFill>
      <Label t="// GABARITO COMENTADO" top={230} />
      <div style={{ position: "absolute", left: 80, top: 290, fontFamily: FONT, fontWeight: 900, fontSize: 100, lineHeight: 0.95, letterSpacing: -4, color: C.white }}>
        MARCOU {q.pega}?<br /><span style={{ color: C.red, fontStyle: "italic" }}>CAIU NA PEGADINHA.</span>
      </div>
      <Enunciado q={q} top={660} size={30} hl />
      <Alt l={q.pega} t={altText(q, q.pega)} top={1050} state={x ? "errada" : null} />
    </AbsoluteFill>
  );
};

const GResposta: React.FC<{ q: QPort }> = ({ q }) => {
  const f = useCurrentFrame();
  const on = f >= wordAt(q.narr, "g2", q.certa.toLowerCase(), 25);
  return (
    <AbsoluteFill>
      <Label t="// RESPOSTA" />
      <div style={{ position: "absolute", left: 80, top: 260, fontFamily: FONT, fontWeight: 900, fontSize: 110, letterSpacing: -4, color: C.white, lineHeight: 0.95 }}>
        LETRA <span style={{ color: GREEN }}>{q.certa}</span>
      </div>
      {q.alts.map(([l, t], i) => (
        <Alt key={l} l={l} t={t} top={480 + i * 108} state={on ? (l === q.certa ? "certa" : l === q.pega ? "errada" : null) : null} />
      ))}
    </AbsoluteFill>
  );
};

const Card: React.FC<{ icon: string; tag: string; top: number; children: React.ReactNode; color?: string }> = ({ icon, tag, top, children, color = C.red }) => {
  const s = useSpring(2);
  return (
    <div style={{ position: "absolute", left: 80, top, width: 860, opacity: s, transform: `translateY(${(1 - s) * 30}px)` }}>
      <div style={{ display: "inline-block", fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.white, background: color, padding: "8px 16px", borderRadius: "8px 8px 0 0" }}>{icon} {tag}</div>
      <div style={{ background: C.box, border: `3px solid ${color}`, borderRadius: "0 12px 12px 12px", padding: "30px 32px" }}>{children}</div>
    </div>
  );
};

const GComentario: React.FC<{ q: QPort }> = ({ q }) => {
  const f = useCurrentFrame();
  const ex = f >= wordAt(q.narr, "g3", q.comentario.needle, 60);
  const [a, b, c] = q.comentario.big;
  return (
    <AbsoluteFill>
      <Label t={`// POR QUE É ${q.certa}?`} />
      <Card icon="💬" tag="COMENTÁRIO" top={270}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 62, letterSpacing: -2, color: C.white, lineHeight: 1.08 }}>
          {a}<span style={{ background: ex ? C.red : "transparent", padding: "0 10px", borderRadius: 6 }}>{b}</span>{c}
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 38, lineHeight: 1.3, color: "#d8d8de", marginTop: 24 }}>{q.comentario.sub}</div>
        <div style={{ marginTop: 26, fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.red }}>{q.tema} · NORMA-PADRÃO</div>
      </Card>
    </AbsoluteFill>
  );
};

const GPegadinha: React.FC<{ q: QPort; frames: number }> = ({ q, frames }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Label t="// NÃO CAIA DE NOVO" />
      <Card icon="⚠️" tag={`PEGADINHA DA BANCA: ${q.tema}`} top={270}>
        {q.regras.map(([v, principal, det, needle], i) => {
          const at = needle === "" ? 0 : needle === "__fim" ? frames - 60 : wordAt(q.narr, "g4", needle, 50 * i);
          const on = f >= at;
          const first = i === 0;
          return (
            <div key={v} style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 0", borderTop: i ? `2px solid ${C.border}` : "none", opacity: on ? 1 : 0.12 }}>
              <div style={{ width: 300, fontFamily: MONO, fontWeight: 700, fontSize: 24, color: first ? GREEN : C.white, lineHeight: 1.25 }}>{v}</div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: C.red }}>→</div>
              <div style={{ flex: 1, textAlign: "right" }}>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: principal.length > 22 ? 30 : 36, color: first ? GREEN : C.white, letterSpacing: -0.5, lineHeight: 1.1 }}>{principal}</div>
                <div style={{ fontFamily: MONO, fontSize: 20, color: first ? C.gray : C.red, marginTop: 4 }}>{det}</div>
              </div>
            </div>
          );
        })}
      </Card>
    </AbsoluteFill>
  );
};

/** imagens reais da plataforma: gabarito e alerta de pegadinha (clipes do vídeo da correção) */
const GPlataforma: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const parte = f < PLAT_A ? 0 : 1;
  const lf = parte ? f - PLAT_A : f;
  const restante = frames - PLAT_A;
  const rate = Math.min(0.79, 92 / restante); // o 2º clipe tem 3,07 s (92 frames): desacelera para cobrir a fala
  const z = parte ? { band: [640, 950] as [number, number], tag: "ALERTA DE PEGADINHA" } : { band: [785, 915] as [number, number], tag: "GABARITO" };
  const zk = spring({ frame: lf, fps, config: { damping: 200, stiffness: 120 } });
  const bandOn = spring({ frame: lf - 6, fps, config: { damping: 200, stiffness: 260 } });
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={PLAT_A}>
        <AbsoluteFill style={{ transformOrigin: "540px 990px", transform: `translateY(${800 - 990}px) scale(${interpolate(zk, [0, 1], [1.15, 1.55])})` }}>
          <OffthreadVideo src={staticFile("footage/correcao-gabarito.mp4")} muted style={{ width: 1080, height: 1920 }} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={PLAT_A} durationInFrames={restante}>
        <AbsoluteFill style={{ transformOrigin: "540px 660px", transform: `translateY(${800 - 660}px) scale(${interpolate(zk, [0, 1], [1.15, 1.6])})` }}>
          <OffthreadVideo src={staticFile("footage/correcao-pegadinha.mp4")} muted playbackRate={rate} style={{ width: 1080, height: 1920 }} />
        </AbsoluteFill>
      </Sequence>
      <AbsoluteFill style={{ background: "rgba(14,14,17,.35)" }} />
      <div style={{ position: "absolute", left: 40, right: 40, top: z.band[0], height: z.band[1] - z.band[0], border: `5px solid ${C.red}`, borderRadius: 14, boxShadow: `0 0 0 2000px rgba(14,14,17,${0.45 * bandOn}), 0 0 40px rgba(227,25,43,.5)`, opacity: bandOn }} />
      <div style={{ position: "absolute", left: 40, top: z.band[0] - 52, fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.white, background: C.red, padding: "8px 14px", borderRadius: 6, opacity: bandOn }}>{z.tag}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 400, background: "linear-gradient(rgba(14,14,17,.94), rgba(14,14,17,.78) 55%, rgba(14,14,17,0))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, height: 740, background: "linear-gradient(rgba(14,14,17,0), rgba(14,14,17,.55) 30%, rgba(14,14,17,.9))" }} />
      <div style={{ position: "absolute", left: 80, top: 190 }}>
        <Mono size={28} color={C.red}>// NA PLATAFORMA · IMAGEM REAL</Mono>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 80, letterSpacing: -2.5, lineHeight: 1, color: C.white, marginTop: 8 }}>
          EM CADA <span style={{ color: C.red, fontStyle: "italic" }}>QUESTÃO</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const CtaGabarito: React.FC<{ q: QPort; frames: number }> = ({ q, frames }) => {
  const f = useCurrentFrame();
  const salva = useSpring(0);
  const segue = Math.min(frames - 60, wordAt(q.narr, "g6", "segue", 40));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 200, display: "flex", justifyContent: "center" }}><Selo size={170} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, textAlign: "center", opacity: salva, transform: `scale(${0.9 + salva * 0.1})` }}>
        <div style={{ fontSize: 120, lineHeight: 1 }}>🔖</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 96, lineHeight: 0.95, letterSpacing: -3.5, color: C.white, marginTop: 10 }}>
          SALVA PRA<br /><span style={{ color: C.red, fontStyle: "italic" }}>REVISAR</span>
        </div>
      </div>
      <FollowBtn at={segue} top={820} />
      <Mono size={28} color={C.white} style={{ position: "absolute", left: 80, top: 1060, width: 860, textAlign: "center", lineHeight: 1.4, opacity: f > segue ? 1 : 0 }}>
        pra próxima questão de português 👊
      </Mono>
      <div style={{ position: "absolute", left: 80, top: 1460, width: 860, textAlign: "center", fontFamily: MONO, fontSize: 18, color: C.gray }}>
        Questão de treino ({q.tema.toLowerCase()}). Imagens reais da plataforma Simulados Operação Aprovação.
      </div>
    </AbsoluteFill>
  );
};

const gabaritoVideo = (q: QPort): React.FC => () => (
  <ShortVideo
    scenes={scenesGabarito(q)}
    narr={q.narr}
    keys={q.keysG}
    musica={`trilha-port-${q.id}-g.wav`}
    render={(id, frames) =>
      id === "gancho" ? <GGancho q={q} /> : id === "resposta" ? <GResposta q={q} /> : id === "comentario" ? <GComentario q={q} /> : id === "pegadinha" ? <GPegadinha q={q} frames={frames} /> : id === "plataforma" ? <GPlataforma frames={frames} /> : <CtaGabarito q={q} frames={frames} />
    }
  />
);

export const SERIE_PORT = QUESTOES.map((q) => ({ q, Questao: questaoVideo(q), Gabarito: gabaritoVideo(q) }));
