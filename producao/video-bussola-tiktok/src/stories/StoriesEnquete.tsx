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
