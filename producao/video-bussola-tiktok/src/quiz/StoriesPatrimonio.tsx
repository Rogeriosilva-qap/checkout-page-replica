// Stories (1080x1920) de divulgação do quiz "Crimes contra o Patrimônio". Paleta do perfil.
// As áreas vazias (Vaga) são para as figurinhas do Instagram (Quiz, Reel, Link, contagem).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, FONT, MONO } from "../theme";
import { Selo } from "../components/assets";
import { HANDLE } from "../kit";

const VERDE = "#22B35E";
const Fundo: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: C.bg }} />
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${C.glow} 0%, rgba(14,14,17,0) 60%)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 8, background: C.red }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1700, display: "flex", justifyContent: "center", alignItems: "center", gap: 14 }}>
      <Selo size={56} />
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.gray }}>{HANDLE}</div>
    </div>
  </AbsoluteFill>
);
const Tag: React.FC<{ t: string }> = ({ t }) => <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.red, letterSpacing: 2 }}>{t}</div>;
const Grande: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 104 }) => (
  <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: -3, textTransform: "uppercase", color: "#fff", marginTop: 16 }}>{children}</div>
);
const Em: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: C.red, fontStyle: "italic" }}>{children}</span>;
/** área livre para figurinha do Instagram (nada é desenhado) */
const Vaga: React.FC<{ top: number; h: number; t: string }> = () => null;

export const StoryPat1: React.FC = () => (
  <AbsoluteFill>
    <Fundo />
    <div style={{ position: "absolute", left: 80, right: 80, top: 250 }}>
      <Tag t="// DIREITO PENAL · PATRIMÔNIO" />
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 52, lineHeight: 1.15, color: C.gray, marginTop: 24 }}>Mandei essa questão nos nossos grupos de estudo…</div>
      <Grande>e só <Em>1 aluno</Em> acertou 😳</Grande>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, color: "#fff", marginTop: 30 }}>Você acerta? 👇</div>
    </div>
    <Vaga top={900} h={700} t="figurinha QUIZ aqui" />
  </AbsoluteFill>
);

export const StoryPat2: React.FC = () => (
  <AbsoluteFill>
    <Fundo />
    <div style={{ position: "absolute", left: 80, right: 80, top: 330 }}>
      <Tag t="// GABARITO" />
      <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 20 }}>
        <div style={{ width: 170, height: 170, borderRadius: 85, background: VERDE, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 110, color: "#fff" }}>A</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 76, lineHeight: 1, textTransform: "uppercase", color: "#fff" }}>Responde<br />pelo <Em>furto</Em> ✓</div>
      </div>
      <div style={{ marginTop: 90, background: C.box, borderRadius: 28, borderLeft: `10px solid ${C.red}`, padding: "40px 44px" }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 50, lineHeight: 1.2, color: "#fff" }}>Filho que furta do pai é isento de pena (art. 181)…</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 62, lineHeight: 1.1, color: C.red, marginTop: 24, textTransform: "uppercase" }}>Mas não se a vítima tem 60 anos ou mais</div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, color: C.gray, marginTop: 20 }}>CP, ART. 183, III · O PAI TINHA 67</div>
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, lineHeight: 1.1, color: "#fff", marginTop: 150 }}>Errou? Relaxa: tem mais <Em>6</Em> no quiz do perfil 👇</div>
    </div>
  </AbsoluteFill>
);

export const StoryPat3: React.FC = () => (
  <AbsoluteFill>
    <Fundo />
    <div style={{ position: "absolute", left: 80, right: 80, top: 230 }}>
      <Tag t="// QUIZ NOVO NO PERFIL 🔥" />
      <Grande size={92}>7 questões de <Em>crimes contra o patrimônio</Em></Grande>
    </div>
    <Vaga top={640} h={760} t="Reel do quiz aqui" />
    <div style={{ position: "absolute", left: 80, right: 80, top: 1440, textAlign: "center" }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: "#fff" }}>Cai em prova de Polícia Civil 👮</div>
      <div style={{ display: "inline-block", marginTop: 18, fontFamily: FONT, fontWeight: 900, fontSize: 50, color: "#fff", border: `5px solid ${C.red}`, borderRadius: 18, padding: "6px 24px" }}>COMENTA: <span style={{ color: C.red }}>_/7</span></div>
    </div>
  </AbsoluteFill>
);

export const StoryPat4: React.FC = () => (
  <AbsoluteFill>
    <Fundo />
    <div style={{ position: "absolute", left: 80, right: 80, top: 230 }}>
      <Tag t="// FICHA TÁTICA" />
      <Grande size={84}>Todas as respostas <Em>estão aqui</Em> 📋</Grande>
    </div>
    <div style={{ position: "absolute", left: 80, top: 520, width: 440, transform: "rotate(-4deg)" }}>
      <Img src={staticFile("quiz-patrimonio/ficha-1.png")} style={{ width: 400, borderRadius: 16, border: `4px solid ${C.red}`, boxShadow: "0 24px 70px rgba(0,0,0,.8)" }} />
    </div>
    <div style={{ position: "absolute", left: 540, right: 70, top: 600 }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, lineHeight: 1.2, color: C.gray }}>Furto, roubo, extorsão, estelionato, receptação e imunidades, com as penas atuais.</div>
      <div style={{ display: "inline-block", marginTop: 30, fontFamily: FONT, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "12px 24px", borderRadius: 14 }}>CADASTRO GRÁTIS</div>
    </div>
    <div style={{ position: "absolute", left: 70, right: 70, top: 1100, borderRadius: 28, background: C.box, border: `4px solid ${C.red}`, padding: "30px 40px", boxShadow: "0 0 70px rgba(227,25,43,.35)" }}>
      <div style={{ position: "absolute", right: 24, top: -70, fontSize: 130 }}>🎅</div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.red, letterSpacing: 2 }}>HO, HO, HO! PRESENTE DE NATAL</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 8 }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 120, lineHeight: 1, color: C.red }}>15%</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 42, lineHeight: 1.05, color: "#fff", textTransform: "uppercase" }}>off nos<br />planos pagos</div>
      </div>
      <div style={{ marginTop: 16, display: "flex", justifyContent: "center" }}>
        <div style={{ border: "4px dashed #fff", borderRadius: 14, padding: "10px 26px", fontFamily: MONO, fontWeight: 700, fontSize: 50, color: "#fff", letterSpacing: 2, background: C.red }}>OPERACAOPAPAINOEL</div>
      </div>
      <div style={{ marginTop: 14, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.gray }}>VÁLIDO ATÉ 06/01</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1560, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 44, color: "#fff" }}>👇 toque no link 👇</div>
  </AbsoluteFill>
);
