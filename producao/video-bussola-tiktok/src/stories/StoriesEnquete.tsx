// Stories 1080x1920 para POSTAGEM MANUAL, com figurinha de ENQUETE.
//
// Por que existem, separados de `StoriesAuto.tsx`: a API oficial do Instagram nao publica
// figurinha nenhuma — link, enquete, quiz, contagem. Entao story com enquete nao sai pelo
// robo, sai da mao, pelo aplicativo. A arte aqui e o oposto da arte automatica: ela DEIXA
// uma faixa vazia no meio, onde a figurinha de enquete e encaixada na hora de postar.
//
// Zona segura: a interface do Instagram cobre ~250 px no topo e ~250 px embaixo.
// A faixa da enquete fica entre y=980 e y=1420, que e onde o polegar alcanca.
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT, MONO } from "../theme";
import { Selo } from "../components/assets";
import { HANDLE } from "../kit";

const Fundo: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: C.bg }} />
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 38%, ${C.glow} 0%, rgba(14,14,17,0) 60%)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10, background: C.red }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1660, display: "flex", justifyContent: "center", alignItems: "center", gap: 14 }}>
      <Selo size={56} />
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.gray }}>{HANDLE}</div>
    </div>
  </AbsoluteFill>
);

const Tag: React.FC<{ t: string }> = ({ t }) => (
  <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, color: C.red, letterSpacing: 2 }}>{t}</div>
);
const Em: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ color: C.red, fontStyle: "italic" }}>{children}</span>
);
const Grande: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 100 }) => (
  <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: -3,
    textTransform: "uppercase", color: "#fff", marginTop: 18 }}>{children}</div>
);
const Sub: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 48, lineHeight: 1.18, color: C.gray, marginTop: 28 }}>{children}</div>
);
/** A faixa da enquete nao desenha nada: e espaco reservado para a figurinha do aplicativo. */
const VagaEnquete: React.FC = () => null;

export const StoryEnquete1: React.FC = () => (
  <AbsoluteFill>
    <Fundo />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300 }}>
      <Tag t="// RESPONDE AÍ" />
      <Grande>Quando você<br />erra uma<br /><Em>questão…</Em></Grande>
      <Sub>Qual é o seu caso, na maioria das vezes?</Sub>
    </div>
    <VagaEnquete />
    <div style={{ position: "absolute", left: 80, right: 80, top: 1470 }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.gray, letterSpacing: 1 }}>
        VOTA AÍ 👆 — AMANHÃ EU MOSTRO O RESULTADO
      </div>
    </div>
  </AbsoluteFill>
);

export const StoryEnquete2: React.FC = () => (
  <AbsoluteFill>
    <Fundo />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300 }}>
      <Tag t="// CADERNO DE ERROS" />
      <Grande>Errou e<br />passou <Em>batido?</Em></Grande>
      <Sub>Questão errada que não vira anotação volta na prova.</Sub>
    </div>
    <VagaEnquete />
    <div style={{ position: "absolute", left: 80, right: 80, top: 1470 }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.gray, letterSpacing: 1 }}>
        SEJA SINCERO 👆
      </div>
    </div>
  </AbsoluteFill>
);

// --- Resposta da enquete (dia seguinte) ---------------------------------------
// A enquete prometeu mostrar o resultado. O resultado de verdade so existe no aplicativo,
// e so o dono do perfil tem os numeros: por isso a arte NAO afirma percentual nenhum.
// Ela repete a mecanica da faixa vazia: no lugar dela entra o print do resultado da
// propria enquete, recompartilhado pelo aplicativo. Assim a promessa e cumprida sem que
// ninguem precise inventar numero.

/** Faixa reservada para o print do resultado da enquete, encaixado na hora de postar. */
const VagaResultado: React.FC = () => null;

export const StoryResultado1: React.FC = () => (
  <AbsoluteFill>
    <Fundo />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300 }}>
      <Tag t="// O RESULTADO" />
      <Grande>Vocês<br />responderam<br /><Em>assim…</Em></Grande>
      <Sub>E tem uma coisa em comum em quase todo erro.</Sub>
    </div>
    <VagaResultado />
    <div style={{ position: "absolute", left: 80, right: 80, top: 1470 }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.gray, letterSpacing: 1 }}>
        ARRASTA PRO LADO 👉 O QUE FAZER COM O ERRO
      </div>
    </div>
  </AbsoluteFill>
);

const Passo: React.FC<{ n: string; t: string; d: string }> = ({ n, t, d }) => (
  <div style={{ display: "flex", gap: 26, alignItems: "flex-start", marginTop: 42 }}>
    <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, color: C.red, marginTop: 6 }}>{n}</div>
    <div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, lineHeight: 1.04, color: "#fff" }}>{t}</div>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 36, lineHeight: 1.22, color: C.gray, marginTop: 10 }}>{d}</div>
    </div>
  </div>
);

export const StoryResultado2: React.FC = () => (
  <AbsoluteFill>
    <Fundo />
    <div style={{ position: "absolute", left: 80, right: 80, top: 250 }}>
      <Tag t="// CADERNO DE ERROS" />
      <Grande size={88}>Errar não<br />ensina.<br /><Em>Anotar ensina.</Em></Grande>
      <Passo n="01" t="Anota o porquê" d="Não a alternativa certa: o motivo de você ter caído." />
      <Passo n="02" t="Separa o tipo" d="Falta de base, desatenção ou pegadinha da banca. São doenças diferentes." />
      <Passo n="03" t="Revisa antes da próxima" d="Erro que você não relê, você repete na prova." />
    </div>
    <div style={{ position: "absolute", left: 80, right: 80, top: 1500 }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.gray, letterSpacing: 1 }}>
        LINK NA BIO 👆
      </div>
    </div>
  </AbsoluteFill>
);
