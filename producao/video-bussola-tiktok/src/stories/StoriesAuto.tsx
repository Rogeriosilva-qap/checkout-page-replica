// Stories 1080x1920 para PUBLICAÇÃO AUTOMÁTICA pela API oficial do Instagram.
//
// Regra que vale só para estes: a API não publica figurinha nenhuma (link, enquete, quiz,
// contagem, menção visível, música). Então, ao contrário de `quiz/StoriesPatrimonio.tsx`,
// aqui NÃO existe espaço vazio esperando figurinha: a arte sai fechada e o CTA é sempre
// "link na bio", porque o toque que leva ao checkout não existe sem o sticker de link.
//
// Zona segura: a interface do Instagram cobre ~250 px no topo (foto e nome) e ~250 px
// embaixo (campo de resposta). Todo conteúdo fica entre y=290 e y=1600.
//
// Saída obrigatória em JPEG: a API só aceita JPEG para imagem de story (PNG e WebP não).
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT, MONO } from "../theme";
import { Selo } from "../components/assets";
import { HANDLE } from "../kit";

const VERDE = "#22B35E";

const Fundo: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: C.bg }} />
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, ${C.glow} 0%, rgba(14,14,17,0) 62%)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10, background: C.red }} />
    <AbsoluteFill style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "300px 80px 400px" }}>
      {children}
    </AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1512, display: "flex", justifyContent: "center", alignItems: "center", gap: 14 }}>
      <Selo size={54} />
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 27, color: C.gray }}>{HANDLE}</div>
    </div>
  </AbsoluteFill>
);

const Tag: React.FC<{ t: string }> = ({ t }) => (
  <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, color: C.red, letterSpacing: 2 }}>{t}</div>
);
const Em: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ color: C.red, fontStyle: "italic" }}>{children}</span>
);
const Grande: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 104 }) => (
  <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: -3, textTransform: "uppercase", color: "#fff", marginTop: 18 }}>{children}</div>
);
/** CTA fechado. Sem figurinha de link, o único caminho é a bio: a seta aponta para cima. */
const LinkNaBio: React.FC<{ texto?: string }> = ({ texto = "Vídeo novo no perfil" }) => (
  <div style={{ marginTop: 72 }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: "#fff", marginBottom: 16 }}>{texto}</div>
    <div style={{ display: "inline-block", background: C.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 52, padding: "14px 32px", borderRadius: 16 }}>☝ LINK NA BIO</div>
  </div>
);
/** Painel de placar, igual ao do Reel, para o story ser reconhecido como a mesma peça. */
const Placar: React.FC<{ esq: [string, string]; dir: [string, string]; nota: string }> = ({ esq, dir, nota }) => {
  const col = (v: [string, string], ok: boolean) => (
    <div style={{ flex: 1, textAlign: "center" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.gray, textTransform: "uppercase", letterSpacing: 1 }}>{v[0]}</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 168, lineHeight: 1, letterSpacing: -7, color: ok ? VERDE : C.red }}>{v[1]}</div>
    </div>
  );
  return (
    <div style={{ marginTop: 44 }}>
      <div style={{ background: C.box, border: `3px solid ${C.red}`, borderRadius: 24, padding: "26px 12px 18px" }}>
        <div style={{ display: "flex", alignItems: "flex-end" }}>
          {col(esq, true)}
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 68, color: "#6A6B78", paddingBottom: 34 }}>×</div>
          {col(dir, false)}
        </div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.gray, textAlign: "center", marginTop: 16, borderTop: `1px solid ${C.border}`, paddingTop: 14 }}>{nota}</div>
      </div>
    </div>
  );
};

// ── Reel "Tiro ao alvo" ───────────────────────────────────────────────────────
export const StoryTiro1: React.FC = () => (
  <Fundo>
    <div>
      <Tag t="// COMO FAZER QUESTÃO" />
      <Grande size={112}>1.000 questões<br />e ainda <Em>errando?</Em> 🎯</Grande>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 50, lineHeight: 1.18, color: C.gray, marginTop: 34 }}>
        Pode não ser falta de estudo.<br />Pode ser falta de <span style={{ color: "#fff" }}>mira</span>.
      </div>
    </div>
    <LinkNaBio />
  </Fundo>
);

export const StoryTiro2: React.FC = () => (
  <Fundo>
    <div>
      <Tag t="// OS 4 PASSOS" />
      {[
        ["1", "MIRE", "Leia o comando: correta ou INCORRETA?"],
        ["2", "RESPIRE", "Ache a palavra que muda tudo"],
        ["3", "DISPARE", "Marque e diga por que as outras erram"],
        ["4", "CONFIRA", "Descubra o motivo do erro"],
      ].map(([n, t, s]) => (
        <div key={n} style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 34 }}>
          <div style={{ width: 92, height: 92, flexShrink: 0, borderRadius: 46, background: C.red, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 56, color: "#fff" }}>{n}</div>
          <div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1, color: "#fff" }}>{t}</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: C.gray, marginTop: 6 }}>{s}</div>
          </div>
        </div>
      ))}
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 48, lineHeight: 1.12, color: "#fff", marginTop: 48 }}>
        Erro sem causa vira <Em>erro repetido</Em> 📒
      </div>
    </div>
    <LinkNaBio texto="O vídeo inteiro está no perfil" />
  </Fundo>
);

// ── Reel "A ordem muda tudo" ──────────────────────────────────────────────────
export const StoryOrdem1: React.FC = () => (
  <Fundo>
    <div>
      <Tag t="// GOIÁS E MINAS" />
      <Grande size={104}>PCGO, PMGO<br />ou PCMG:<br /><Em>qual primeiro?</Em></Grande>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 48, lineHeight: 1.18, color: C.gray, marginTop: 34 }}>
        Mesmo tempo de estudo.<br />Resultados diferentes.<br /><span style={{ color: "#fff" }}>A diferença foi a ordem.</span> 🧱
      </div>
    </div>
    <LinkNaBio />
  </Fundo>
);

export const StoryOrdem2: React.FC = () => (
  <Fundo>
    <div>
      <Tag t="// MATÉRIAS QUE FALTAM" />
      <Grande size={76}>Para disputar<br />os <Em>três</Em> concursos</Grande>
    </div>
    <Placar esq={["base PC de Goiás", "6"]} dir={["base PM de Goiás", "8"]} nota="matérias diferentes · editais GO 2022 e MG 2024" />
    <div style={{ marginTop: 44, fontFamily: FONT, fontWeight: 800, fontSize: 42, lineHeight: 1.2, color: C.gray }}>
      Quem começa pela <span style={{ color: "#fff" }}>Civil</span> desce para a Militar sem recomeçar nada.
    </div>
    <LinkNaBio texto="A conta inteira está no vídeo" />
  </Fundo>
);

export const StoryOrdem3: React.FC = () => (
  <Fundo>
    <div>
      <Tag t="// NÃO É SÓ QUANTIDADE" />
      <Grande size={76}>Tópicos de <Em>edital</Em> ⛏️</Grande>
    </div>
    <Placar esq={["PC de Goiás", "265"]} dir={["PM de Goiás", "162"]} nota="em Direito Penal, 33 contra 22" />
    <div style={{ marginTop: 44, fontFamily: FONT, fontWeight: 800, fontSize: 42, lineHeight: 1.2, color: C.gray }}>
      Quem estuda no nível da Civil responde a questão da Militar. <span style={{ color: "#fff" }}>O contrário deixa buraco.</span>
    </div>
    <LinkNaBio texto="3 dias grátis, sem cartão" />
  </Fundo>
);

// ── Virada 2027 ───────────────────────────────────────────────────────────────
// Publicados A MAO enquanto o robo esta parado, entao o StoryVirada3 abre uma
// faixa vazia de proposito: e onde entra a figurinha de enquete, que a API nao
// consegue por sozinha.

/** Variante do Fundo alinhada ao topo, deixando o rodape livre para figurinha. */
const FundoTopo: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: C.bg }} />
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 34%, ${C.glow} 0%, rgba(14,14,17,0) 62%)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10, background: C.red }} />
    <AbsoluteFill style={{ display: "flex", flexDirection: "column", justifyContent: "flex-start", padding: "330px 80px 0" }}>
      {children}
    </AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1512, display: "flex", justifyContent: "center", alignItems: "center", gap: 14 }}>
      <Selo size={54} />
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 27, color: C.gray }}>{HANDLE}</div>
    </div>
  </AbsoluteFill>
);

export const StoryVirada1: React.FC = () => (
  <Fundo>
    <div>
      <Tag t="// 01 . 01 . 2027" />
      <Grande size={106}>00H05<br />e a luz<br /><Em>ainda acesa</Em></Grande>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 48, lineHeight: 1.18, color: C.gray, marginTop: 36 }}>
        Cinco minutos depois da virada,<br />enquanto a cidade ainda estoura<br />lá fora, tem gente sentando.
      </div>
    </div>
    <LinkNaBio texto="Vídeo novo no perfil" />
  </Fundo>
);

export const StoryVirada2: React.FC = () => (
  <Fundo>
    <div>
      <Tag t="// A META DE VERDADE" />
      <Grande size={100}>Dia 1<br />todo mundo<br /><Em>estuda.</Em></Grande>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 50, lineHeight: 1.18, color: C.gray, marginTop: 36 }}>
        A meta não é começar hoje.<br />
        <span style={{ color: "#fff" }}>É não sumir no dia 4.</span>
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, lineHeight: 1.22, color: C.gray, marginTop: 40, borderLeft: `6px solid ${C.red}`, paddingLeft: 26 }}>
        Nenhum ano te deu a vaga.<br />Todos te deram o hábito.
      </div>
    </div>
    <LinkNaBio texto="O Reel da virada está no perfil" />
  </Fundo>
);

export const StoryVirada3: React.FC = () => (
  <FundoTopo>
    <div>
      <Tag t="// ME CONTA AÍ" />
      <Grande size={96}>Quando você<br />volta a <Em>estudar?</Em></Grande>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 46, lineHeight: 1.2, color: C.gray, marginTop: 34 }}>
        Sem julgamento. Só pra eu saber<br />pra quando preparar os simulados.
      </div>
    </div>
    {/* faixa vazia proposital: a enquete vai aqui */}
  </FundoTopo>
);
