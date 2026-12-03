import { createFileRoute, Link } from "@tanstack/react-router";
import { getGrupos, getOfertaPlataforma, type Grupo, type OfertaPlataforma } from "@/lib/grupos";
import logo from "@/assets/logo-operacao-aprovacao.png.asset.json";

const TITLE = "Comece por aqui | Operação Aprovação";
const DESC = "Plataforma de simulados no padrão da banca e grupos de estudo gratuitos para PMGO, PCGO, PM SP, PCMG, PC TO e GCM Goiânia.";

export const Route = createFileRoute("/comece")({
  // Página de destino de anúncios e da bio: fora do sitemap e sem indexação.
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { g?: string } => (typeof s["g"] === "string" && s["g"].length <= 20 ? { g: s["g"] } : {}),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Comece por aqui · Operação Aprovação" },
      { property: "og:description", content: DESC },
    ],
  }),
  component: ComecePage,
});

function Card({ g, destaque }: { g: Grupo; destaque: boolean }) {
  return (
    <a className={`gr-card${destaque ? " gr-hi" : ""}`} href={g.href} target="_blank" rel="noopener noreferrer">
      <img className="gr-ico" src={g.icone} alt="" width={64} height={64} loading="lazy" />
      <span className="gr-txt">
        <span className="gr-nome">{g.nome}</span>
        <span className="gr-desc">{g.desc}</span>
        <span className="gr-tags">{g.tags.map((t) => <span key={t}>{t}</span>)}</span>
      </span>
      <span className="gr-btn">Entrar<span aria-hidden="true"> →</span></span>
    </a>
  );
}

function Plataforma({ o }: { o: OfertaPlataforma }) {
  return (
    <a className="gr-plat" href={o.href} target="_blank" rel="noopener noreferrer">
      {o.cupom ? <span className="gr-plat-selo">LANÇAMENTO · {o.cupom.desconto} OFF</span> : null}
      <span className="gr-plat-kicker">PLATAFORMA DE SIMULADOS</span>
      <span className="gr-plat-nome">Simulados Operação Aprovação</span>
      <span className="gr-plat-desc">Simulados no padrão da sua banca, com gabarito comentado e ranking. O 1º simulado é grátis.</span>
      {o.cupom ? (
        <span className="gr-plat-cupom">
          Cupom <b>{o.cupom.codigo}</b> já aplicado por este link · até {o.cupom.ate}
        </span>
      ) : null}
      <span className="gr-plat-btn">{o.cupom ? `Garantir ${o.cupom.desconto} de desconto` : "Acessar a plataforma"}<span aria-hidden="true"> →</span></span>
    </a>
  );
}

function ComecePage() {
  const { g } = Route.useSearch();
  const grupos = getGrupos(g);
  const oferta = getOfertaPlataforma();
  return (
    <main className="grupos">
      <div className="gr-wrap">
        <img className="gr-logo" src={logo.url} alt="Operação Aprovação" width={96} height={96} />
        <p className="gr-kicker">LINKS OFICIAIS · OPERAÇÃO APROVAÇÃO</p>
        <h1>Comece <em>por aqui</em></h1>
        <p className="gr-sub">Treine na plataforma de simulados e estude junto nos grupos gratuitos do WhatsApp.</p>
        {oferta ? <Plataforma o={oferta} /> : null}
        <h2 className="gr-secao">Grupos de estudo grátis · WhatsApp</h2>
        <p className="gr-secao-sub">Escolha o seu concurso: Questão do Dia, gabarito comentado e notícias só com fonte oficial.</p>
        {grupos.length ? (
          <nav className="gr-list" aria-label="Grupos de estudo">
            {grupos.map((x, i) => <Card key={x.id} g={x} destaque={i === 0 && x.id === g} />)}
          </nav>
        ) : (
          <p className="gr-vazio">Os grupos abrem em breve.</p>
        )}
        <ul className="gr-regras">
          <li>Gratuitos e abertos</li>
          <li>Sem PDF pirata e sem spam</li>
          <li>Notícia só com fonte oficial</li>
        </ul>
        <p className="gr-foot">
          Conteúdo educativo, sem vínculo com as corporações, governos ou bancas. Não garantimos aprovação.
          <br />
          <Link to="/politica-de-privacidade">Privacidade</Link> · <Link to="/termos-de-uso">Termos</Link>
        </p>
      </div>
    </main>
  );
}
