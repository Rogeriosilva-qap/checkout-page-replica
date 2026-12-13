// Quiz de português (7 questões do banco da plataforma: 5 Combatente/nível médio + 2 Caveira) com 5 s de contagem cada,
// depois telas reais da plataforma (questão comentada, caderno de erros, ficha tática, lista de recursos) e CTA para a bio.
// Questões (questoes_banco): b8dc763a AOCP · 75fd56fd Cebraspe · 1cc09c6c IGECS · 70e04dec FGV · 7cdc8ff3 Instituto Avalia ·
// 22142dba FGV (Caveira) · 33d20311 Cebraspe (Caveira). Telas gravadas com conta de teste; ficha com seções pagas borradas no raster.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import narrJson from "../data/narracao-quiz-portugues.json";
import { C, FONT, MONO } from "../theme";
import { Mono, Title, useSpring } from "../components/ui";
import { HANDLE, Narr, Scene, ShortVideo, total, wordAt } from "../kit";

const NARR = narrJson as Narr;
const VERDE = "#22B35E";
const GOLD = "#E2B53E";
const CT = 150;
const dur = (v: string, hold: number) => Math.ceil(NARR.cenas[v].duracao * 30) + 3 + hold;

export const SCENES_QUIZ_PORTUGUES: Scene[] = [
  { id: "h", frames: dur("h", 8), voz: "h" },
  ...[1, 2, 3, 4, 5, 6, 7].flatMap((n) => [
    { id: `q${n}`, frames: dur(`q${n}`, 14), voz: `q${n}` },
    { id: `ct${n}`, frames: CT },
    { id: `r${n}`, frames: dur(`r${n}`, 14), voz: `r${n}` },
  ]),
  { id: "pl1", frames: dur("pl1", 12), voz: "pl1" },
  { id: "pl2", frames: dur("pl2", 16), voz: "pl2" },
  { id: "pl3", frames: dur("pl3", 14), voz: "pl3" },
  { id: "pl4", frames: dur("pl4", 26), voz: "pl4" },
  { id: "fim", frames: dur("fim", 60), voz: "fim" },
];
export const TOTAL_QUIZ_PORTUGUES = total(SCENES_QUIZ_PORTUGUES);
const KEYS = ["sete", "cinco", "caveira", "certo", "errado", "enxergar", "x", "faz", "mal", "mau", "bem", "bom", "nao", "antes", "indireta", "foi", "singular", "visto", "causa", "portanto", "pegadinha", "comentario", "caderno", "erros", "simulado", "prova", "ficha", "tatica", "completa", "bio", "acertou", "comenta"];
const pop = (f: number, at: number, fps: number) => spring({ frame: f - at, fps, config: { damping: 13, stiffness: 230 } });
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const Som: React.FC<{ at: number; src: string; vol: number; dur?: number }> = ({ at, src, vol, dur = 60 }) => <Sequence from={Math.max(0, at)} durationInFrames={dur} layout="none"><Audio src={staticFile(src)} volume={vol} /></Sequence>;

const Placar: React.FC<{ n: number }> = ({ n }) => (
  <div style={{ position: "absolute", right: 60, top: 175, display: "flex", gap: 8 }}>
    {[1, 2, 3, 4, 5, 6, 7].map((i) => <div key={i} style={{ width: 36, height: 12, borderRadius: 6, background: i < n ? "rgba(227,25,43,.55)" : i === n ? C.red : "rgba(255,255,255,.15)" }} />)}
  </div>
);
const Contagem: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.max(1, 5 - Math.floor(f / 30));
  const s = 1 + 0.12 * Math.max(0, 1 - (f % 30) / 10);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1085, textAlign: "center" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 18, fontFamily: MONO, fontWeight: 700, fontSize: 70, color: C.white, background: C.red, borderRadius: 22, padding: "2px 34px", transform: `scale(${s})` }}>⏱ {n}</span>
      </div>
      <Audio src={staticFile("sfx/memes/relogio.wav")} volume={0.35} />
    </>
  );
};

type Q = { n: number; banca: string; tema: string; caveira?: boolean; enun: React.ReactNode; alts?: [string, React.ReactNode][]; certa: string; expl: React.ReactNode; faaah?: boolean; fs?: number };
const b = (t: string) => <b style={{ color: C.red }}>{t}</b>;
const QS: Q[] = [
  { n: 1, banca: "AOCP", tema: "ORTOGRAFIA", enun: "Assinale a palavra grafada corretamente.", certa: "C", fs: 50,
    alts: [["A", "excessão"], ["B", "paralizar"], ["C", "enxergar"], ["D", "advinhar"], ["E", "esteriótipo"]],
    expl: <>Certo: exceção · paralisar · adivinhar · estereótipo</> },
  { n: 2, banca: "CEBRASPE", tema: "CONCORDÂNCIA", enun: <>Julgue o item: {b("Fazem")} dois anos que a Guarda Civil Municipal iniciou o novo treinamento.</>, certa: "E", faaah: true,
    expl: <>Fazer indicando tempo é impessoal: <b style={{ color: VERDE }}>FAZ</b> dois anos.</> },
  { n: 3, banca: "IGECS", tema: "MAL × MAU", enun: <>Assinale a alternativa em que {b("mal")} ou {b("mau")} está empregado corretamente.</>, certa: "B", fs: 38,
    alts: [["A", "Ele sempre foi considerado um mal motorista pelos colegas."], ["B", "O motorista estacionou mal o veículo em frente à garagem."], ["C", "Mau chegou ao trabalho, já foi chamado pela chefia."], ["D", "Não há mau que sempre dure, nem bem que nunca se acabe."]],
    expl: <><b style={{ color: VERDE }}>MAL</b> ↔ bem · <b style={{ color: VERDE }}>MAU</b> ↔ bom</> },
  { n: 4, banca: "FGV", tema: "COLOCAÇÃO PRONOMINAL", enun: "Assinale a alternativa em que a colocação do pronome oblíquo átono está correta.", certa: "C", fs: 39,
    alts: [["A", "Não informaram-me a mudança de horário."], ["B", "Informaram-me não a mudança de horário."], ["C", "Não me informaram a mudança de horário."], ["D", "Não informaram me a mudança de horário."], ["E", "Me não informaram a mudança de horário."]],
    expl: <>O <b style={{ color: VERDE }}>NÃO</b> puxa o pronome pra antes do verbo.</> },
  { n: 5, banca: "INSTITUTO AVALIA", tema: "PORQUÊS", enun: <>Assinale a alternativa em que o uso de {b("por que")} está correto.</>, certa: "D", fs: 42,
    alts: [["A", "Você faltou por que?"], ["B", "O por que da ausência foi explicado ao grupo."], ["C", "Ele faltou à convocação por que estava doente."], ["D", "Não sei por que ele faltou à convocação."]],
    expl: <>Pergunta indireta = <b style={{ color: VERDE }}>por qual motivo</b> → separado.</> },
  { n: 6, banca: "FGV", tema: "CONCORDÂNCIA", caveira: true, faaah: true, enun: <>Complete corretamente: “{b("Mais de um")} candidato ___ aprovado na prova.”</>, certa: "B", fs: 52,
    alts: [["A", "foram"], ["B", "foi"], ["C", "serão"], ["D", "eram"], ["E", "estavam"]],
    expl: <><b style={{ color: VERDE }}>Mais de um</b> + verbo no singular.</> },
  { n: 7, banca: "CEBRASPE", tema: "CONECTIVOS", caveira: true, enun: <>Em “O comandante suspendeu a operação, {b("porquanto")} as condições climáticas colocavam a tropa em risco”, o conector pode ser substituído, mantendo o sentido, por</>, certa: "B", fs: 46,
    alts: [["A", "porém"], ["B", "visto que"], ["C", "portanto"], ["D", "a fim de que"], ["E", "conquanto"]],
    expl: <>Porquanto = <b style={{ color: VERDE }}>causa</b>. Portanto = conclusão.</> },
];

const Questao: React.FC<{ q: Q; fase: 0 | 1 | 2 }> = ({ q, fase }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const card = fase === 0 ? useSpring(0) : 1;
  const ok = fase === 2 ? pop(f, 4, fps) : 0;
  const ex = fase === 2 ? pop(f, 24, fps) : 0;
  const ce = !q.alts;
  const fs = q.fs ?? 36;
  const altIn = (i: number) => (fase === 0 ? pop(f, 10 + i * 5, fps) : 1);
  const curta = q.alts && q.alts.every(([, t]) => typeof t === "string" && t.length < 14);
  return (
    <AbsoluteFill>
      <Placar n={q.n} />
      <div style={{ position: "absolute", left: 60, top: 168, fontFamily: FONT, fontWeight: 900, fontSize: 30, textTransform: "uppercase", color: C.white, background: q.caveira ? C.red : "rgba(255,255,255,.12)", border: q.caveira ? "none" : "2px solid rgba(255,255,255,.3)", borderRadius: 10, padding: "4px 16px" }}>{q.caveira ? "💀 Nível caveira" : "Nível médio"}</div>
      <div style={{ position: "absolute", left: 50, top: 235, width: 980, background: "#F7F5F0", borderRadius: 18, padding: "24px 32px", opacity: card, transform: `translateY(${(1 - card) * 60}px)`, boxShadow: "0 30px 80px rgba(0,0,0,.5)" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.red, letterSpacing: 1 }}>QUESTÃO {q.n}/7 · {q.banca} · {q.tema}</div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: ce ? 54 : q.n === 7 ? 40 : 44, lineHeight: 1.25, color: "#15151A", marginTop: 10 }}>{q.enun}</div>
        {q.alts ? (
          <div style={{ marginTop: 16, display: curta ? "grid" : "flex", gridTemplateColumns: curta ? "1fr 1fr" : undefined, flexDirection: "column", gap: 10 }}>
            {q.alts.map(([l, t], i) => {
              const s = altIn(i);
              const certa = l === q.certa && fase === 2;
              return (
                <div key={l} style={{ display: "flex", alignItems: "center", gap: 16, padding: "8px 14px", borderRadius: 12, border: `3px solid ${certa && ok > 0.5 ? VERDE : "#D9D4C8"}`, background: certa ? `rgba(34,179,94,${0.18 * ok})` : "transparent", opacity: fase === 2 && !certa ? 0.35 : s, transform: `translateX(${(1 - s) * -40}px)` }}>
                  <div style={{ width: 48, height: 48, flexShrink: 0, borderRadius: 24, border: "3px solid #15151A", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 26, color: "#15151A" }}>{l}</div>
                  <div style={{ flex: 1, fontFamily: FONT, fontWeight: 700, fontSize: fs, lineHeight: 1.2, color: "#15151A" }}>{t}</div>
                  {certa ? <div style={{ fontSize: 46, color: VERDE, fontWeight: 900, opacity: ok, transform: `scale(${ok})` }}>✓</div> : null}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
      {ce ? (
        <div style={{ position: "absolute", left: 60, top: 720, width: 960, display: "flex", gap: 24, opacity: card }}>
          {[["✓ Certo", VERDE, "C"], ["✗ Errado", C.red, "E"]].map(([txt, cor, l]) => {
            const marcado = fase === 2 && l === q.certa;
            return <div key={l} style={{ flex: 1, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 56, textTransform: "uppercase", color: C.white, padding: "20px 0", borderRadius: 16, border: `4px solid ${cor}`, background: marcado ? cor : "transparent", opacity: fase === 2 && !marcado ? 0.3 : 1, transform: `scale(${marcado ? 1 + 0.08 * ok : 1})` }}>{txt}</div>;
          })}
        </div>
      ) : null}
      {fase === 1 ? <Contagem /> : null}
      {fase === 2 ? (
        <>
          <div style={{ position: "absolute", left: 60, top: ce ? 900 : 1075, width: 960, background: C.box, border: `3px solid ${VERDE}`, borderRadius: 16, padding: "14px 24px", fontFamily: FONT, fontWeight: 800, fontSize: 38, lineHeight: 1.22, color: C.white, textAlign: "center", opacity: ex, transform: `translateY(${(1 - ex) * 30}px)` }}>{q.expl}</div>
          <Som at={2} src="sfx/memes/ding.mp3" vol={0.35} />
          {q.faaah ? <Som at={8} src="sfx/memes/faaa-limpo.mp3" vol={0.45} dur={56} /> : null}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, wordAt(NARR, "h", "cinco", 70), fps);
  const c = pop(f, wordAt(NARR, "h", "caveira", 120), fps);
  const t = pop(f, wordAt(NARR, "h", "segundos", 170), fps);
  return (
    <AbsoluteFill>
      <Mono size={30} color={C.red} style={{ position: "absolute", left: 80, top: 230, opacity: useSpring(0) }}>// QUESTÕES DE PROVA POLICIAL</Mono>
      <Title size={128} parts={[{ t: "Quiz de", br: true }, { t: "português", hit: true }]} style={{ position: "absolute", left: 80, top: 300, width: 940 }} />
      <div style={{ position: "absolute", left: 80, top: 640, display: "flex", flexDirection: "column", gap: 18 }}>
        <span style={{ alignSelf: "flex-start", fontFamily: FONT, fontWeight: 900, fontSize: 54, textTransform: "uppercase", color: C.white, border: "4px solid rgba(255,255,255,.35)", borderRadius: 12, padding: "6px 24px", opacity: a, transform: `translateX(${(1 - a) * -60}px)` }}>5 nível médio</span>
        <span style={{ alignSelf: "flex-start", fontFamily: FONT, fontWeight: 900, fontSize: 54, textTransform: "uppercase", color: C.white, background: C.red, borderRadius: 12, padding: "6px 24px", opacity: c, transform: `translateX(${(1 - c) * -60}px) rotate(-2deg)` }}>💀 2 nível caveira</span>
      </div>
      <div style={{ position: "absolute", left: 80, top: 900, fontFamily: MONO, fontWeight: 700, fontSize: 44, color: C.white, opacity: t }}>⏱ 5 s por questão · pausa se precisar</div>
      <Som at={wordAt(NARR, "h", "caveira", 120)} src="sfx/memes/impacto.mp3" vol={0.35} />
    </AbsoluteFill>
  );
};

/** Moldura com print real da plataforma (largura 640, centralizada), com rolagem e destaques. */
const W = 640;
const Tela: React.FC<{ src: string; srcW: number; y: number; h?: number; o?: number; children?: React.ReactNode }> = ({ src, srcW, y, h = 960, o = 1, children }) => {
  const k = W / srcW;
  return (
    <div style={{ position: "absolute", left: (1080 - W) / 2, top: 250, width: W, height: h, overflow: "hidden", borderRadius: 26, border: `4px solid ${GOLD}66`, boxShadow: "0 30px 90px rgba(0,0,0,.65)", background: "#0f1012", opacity: o }}>
      <div style={{ position: "absolute", left: 0, top: -y * k, width: W }}>
        <Img src={staticFile(src)} style={{ width: W, display: "block" }} />
        {children}
      </div>
    </div>
  );
};
/** destaque em coordenadas do print original */
const Marca: React.FC<{ srcW: number; x: number; y: number; w: number; h: number; o: number }> = ({ srcW, x, y, w, h, o }) => {
  const k = W / srcW;
  return <div style={{ position: "absolute", left: x * k - 6, top: y * k - 6, width: w * k + 12, height: h * k + 12, border: `5px solid ${C.red}`, borderRadius: 12, opacity: o, boxShadow: `0 0 ${28 * o}px rgba(227,25,43,.8)` }} />;
};
const Selo: React.FC<{ t: string; o: number }> = ({ t, o }) => (
  <div style={{ position: "absolute", left: 60, top: 168, fontFamily: FONT, fontWeight: 900, fontSize: 40, textTransform: "uppercase", color: C.white, background: C.red, padding: "6px 20px", borderRadius: 10, opacity: o, transform: `scale(${0.7 + o * 0.3})`, transformOrigin: "left", zIndex: 5 }}>{t}</div>
);
const Toque: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at - 8, at, at + 14], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: 40, background: "rgba(255,255,255,.35)", border: "4px solid #fff", opacity: p, transform: `scale(${0.6 + p * 0.5})` }} />;
};

// card-*.png: 736 px de largura (2x de 368). Status "Errou" ~1037; comentário ~1290–1500; pegadinha ~1515–1655.
const Pl1: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tResp = wordAt(NARR, "pl1", "responde", 75);
  const tCom = wordAt(NARR, "pl1", "comentário", 100);
  const tPeg = wordAt(NARR, "pl1", "pegadinha", 125);
  const sw = interpolate(f, [tResp, tResp + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y = interpolate(f, [tResp + 6, tResp + 30], [0, 1000], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const k = W / 736;
  return (
    <AbsoluteFill>
      <Selo t="📚 Banco de questões" o={useSpring(0)} />
      <Tela src="plataforma/card-marcada.png" srcW={736} y={0} o={1 - sw} />
      <Tela src="plataforma/card-depois.png" srcW={736} y={y} o={sw}>
        <Marca srcW={736} x={20} y={1285} w={696} h={222} o={pop(f, tCom, fps)} />
        <Marca srcW={736} x={20} y={1512} w={696} h={150} o={pop(f, tPeg, fps)} />
      </Tela>
      <Toque x={(1080 - W) / 2 + 340 * k} y={250 + 545 * k} at={tResp - 12} />
      <Som at={tResp - 12} src="sfx/memes/pop.mp3" vol={0.35} />
      <Som at={tResp} src="sfx/memes/erro.mp3" vol={0.3} />
    </AbsoluteFill>
  );
};
// caderno.png: 800 px. Quadro de números 520–962; botão "Refazer no modo redenção" ~2165–2262.
const Pl2: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tSim = wordAt(NARR, "pl2", "simulado", 70);
  const y = interpolate(f, [tSim - 20, tSim + 4], [80, 1350], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const slogan = pop(f, tSim, fps);
  return (
    <AbsoluteFill>
      <Selo t="📕 Caderno de erros" o={useSpring(0)} />
      <Tela src="plataforma/caderno.png" srcW={800} y={y}>
        <Marca srcW={800} x={30} y={515} w={740} h={450} o={pop(f, 14, fps) * interpolate(f, [tSim - 22, tSim - 14], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
        <Marca srcW={800} x={40} y={2160} w={720} h={105} o={pop(f, tSim + 6, fps)} />
      </Tela>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1100, textAlign: "center", opacity: slogan, transform: `scale(${1.4 - slogan * 0.4}) rotate(-2deg)` }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, textTransform: "uppercase", color: C.white, background: C.red, borderRadius: 12, padding: "8px 24px" }}>Erra no simulado, não na prova</span>
      </div>
      <Som at={tSim} src="sfx/memes/carimbo.mp3" vol={0.4} />
    </AbsoluteFill>
  );
};
// ficha-colocacao.png: 800 × 3300; seções 02, 04, 05 e 06 borradas no próprio raster. Seção 03 (ênclise) em 2240–2816.
const Pl3: React.FC = () => {
  const f = useCurrentFrame();
  const y = interpolate(f, [18, 70], [0, 1450], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => t * t * (3 - 2 * t) });
  return (
    <AbsoluteFill>
      <Selo t="📋 Ficha tática do assunto" o={useSpring(0)} />
      <Tela src="plataforma/ficha-colocacao.png" srcW={800} y={y} />
      <Som at={16} src="sfx/memes/whoosh.mp3" vol={0.3} />
    </AbsoluteFill>
  );
};

const ITENS: [string, string, string | null][] = [
  ["Simulados por banca e edital", "Simulados", "plataforma/simulado-novo.png"],
  ["Questões comentadas", "comentadas", "plataforma/card-depois.png"],
  ["+190 Fichas Táticas", "fichas", "plataforma/fichas-lista.png"],
  ["Dossiê Tático", "dossiê", "plataforma/dossies.png"],
  ["Flashcards", "flashcards", "plataforma/flashcards.png"],
  ["Ranking", "ranking", null],
  ["Caderno de erros", "", "plataforma/caderno.png"],
];
const Pl4: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ts = ITENS.map(([, k], i) => (k ? wordAt(NARR, "pl4", k, 10 + i * 40) : 0));
  ts[6] = ts[5] + 14;
  const tPlat = wordAt(NARR, "pl4", "plataforma", 250);
  let img = ITENS[0][2]!;
  ITENS.forEach(([, , s], i) => { if (s && f >= ts[i] - 4 && i !== 6) img = s; });
  const selo = pop(f, tPlat, fps);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 600, top: 250, width: 420, height: 760, overflow: "hidden", borderRadius: 22, border: `4px solid ${GOLD}66`, boxShadow: "0 30px 90px rgba(0,0,0,.65)", transform: "rotate(2deg)", opacity: useSpring(0) }}>
        <Img src={staticFile(img)} style={{ width: 420, display: "block", marginTop: img.includes("card-depois") ? -560 : 0 }} />
      </div>
      <div style={{ position: "absolute", left: 60, top: 240, width: 560, display: "flex", flexDirection: "column", gap: 14 }}>
        {ITENS.map(([t], i) => {
          const s = pop(f, ts[i], fps);
          return (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 14, opacity: s, transform: `translateX(${(1 - s) * -50}px)` }}>
              <span style={{ width: 52, height: 52, flexShrink: 0, borderRadius: 12, background: VERDE, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, fontWeight: 900, color: "#fff" }}>✓</span>
              <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 38, lineHeight: 1.05, textTransform: "uppercase", color: C.white }}>{t}</span>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 60, top: 1040, width: 960, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 58, lineHeight: 1, textTransform: "uppercase", color: C.white, background: C.red, borderRadius: 14, padding: "18px 0", opacity: selo, transform: `scale(${1.3 - selo * 0.3})`, boxShadow: "0 0 50px rgba(227,25,43,.5)" }}>Plataforma de simulados <i>completa</i></div>
      {ts.slice(0, 6).map((t, i) => <Som key={i} at={t} src="sfx/memes/pop.mp3" vol={0.25} dur={20} />)}
      <Som at={tPlat} src="sfx/memes/impacto.mp3" vol={0.35} />
    </AbsoluteFill>
  );
};

const Fim: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, 2, fps);
  const s = pop(f, 30, fps);
  const bio = pop(f, wordAt(NARR, "fim", "link", 60), fps);
  const pulse = 1 + Math.sin((f / fps) * Math.PI * 3.2) * 0.035;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 80, top: 220, width: 920, opacity: a, transform: `scale(${0.8 + a * 0.2})`, transformOrigin: "left" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 92, lineHeight: 0.95, textTransform: "uppercase", color: C.white }}>Quantas das 7 você <span style={{ color: C.red, fontStyle: "italic" }}>acertou?</span></div>
        <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
          {["0", "1", "2", "3", "4", "5", "6", "7"].map((l) => <span key={l} style={{ width: 98, height: 98, borderRadius: 49, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 46, color: C.white, background: C.box, border: `4px solid ${C.red}` }}>{l}</span>)}
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.white, marginTop: 16, textTransform: "uppercase" }}>Comenta aí 👇</div>
      </div>
      <div style={{ position: "absolute", left: 80, top: 720, width: 920, display: "flex", alignItems: "center", gap: 20, background: C.box, border: "3px solid rgba(255,255,255,.2)", borderRadius: 16, padding: "18px 26px", opacity: s, transform: `translateX(${(1 - s) * 60}px)` }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.white, background: C.red, borderRadius: 10, padding: "6px 18px" }}>+ SEGUIR</span>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.white }}>{HANDLE}</span>
      </div>
      <div style={{ position: "absolute", left: 110, top: 920, width: 860, height: 130, background: C.red, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 50, color: C.white, opacity: bio, transform: `scale(${pulse})`, boxShadow: "0 0 50px rgba(227,25,43,.55)" }}>PLATAFORMA · LINK NA BIO 👆</div>
    </AbsoluteFill>
  );
};

export const QuizPortuguesVideo: React.FC = () => (
  <ShortVideo
    scenes={SCENES_QUIZ_PORTUGUES}
    narr={NARR}
    keys={KEYS}
    musica="trilha-quiz-portugues.wav"
    render={(id) => {
      if (id === "h") return <Gancho />;
      if (id === "pl1") return <Pl1 />;
      if (id === "pl2") return <Pl2 />;
      if (id === "pl3") return <Pl3 />;
      if (id === "pl4") return <Pl4 />;
      if (id === "fim") return <Fim />;
      const m = /^(q|ct|r)([1-7])$/.exec(id);
      if (m) return <Questao q={QS[Number(m[2]) - 1]} fase={m[1] === "q" ? 0 : m[1] === "ct" ? 1 : 2} />;
      return null;
    }}
  />
);

export const CapaQuizPortugues: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
    <Mono size={34} color={C.red} style={{ position: "absolute", left: 80, top: 300 }}>// PROVA POLICIAL · 7 QUESTÕES</Mono>
    <div style={{ position: "absolute", left: 80, top: 370, width: 940, fontFamily: FONT, fontWeight: 900, fontSize: 128, lineHeight: 0.95, letterSpacing: -4, textTransform: "uppercase", color: C.white }}>Quiz de <span style={{ color: C.red, fontStyle: "italic" }}>português</span></div>
    <div style={{ position: "absolute", left: 80, top: 690, display: "flex", flexDirection: "column", gap: 18 }}>
      <span style={{ alignSelf: "flex-start", fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.white, border: "4px solid rgba(255,255,255,.35)", borderRadius: 14, padding: "8px 26px" }}>5 NÍVEL MÉDIO</span>
      <span style={{ alignSelf: "flex-start", fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.white, background: C.red, borderRadius: 14, padding: "8px 26px" }}>💀 2 NÍVEL CAVEIRA</span>
    </div>
    <div style={{ position: "absolute", left: 80, top: 1020, fontFamily: FONT, fontWeight: 900, fontSize: 60, textTransform: "uppercase", color: C.white }}>Quantas você <span style={{ color: C.red }}>acerta?</span> ⏱ 5 s</div>
  </AbsoluteFill>
);
