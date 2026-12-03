import { describe, expect, it } from "vitest";
import { getGrupos, getOfertaPlataforma, hojeCupom, linkDeGrupo } from "@/lib/grupos";

const vazio = { missaoGoiasUrl: "", grupoPcmgUrl: "", grupoPmspUrl: "", grupoPctoUrl: "", grupoGcmGoianiaUrl: "" };
const todos = {
  missaoGoiasUrl: "https://chat.whatsapp.com/AAA111",
  grupoPcmgUrl: "https://chat.whatsapp.com/BBB222",
  grupoPmspUrl: "https://chat.whatsapp.com/CCC333",
  grupoPctoUrl: "https://chat.whatsapp.com/DDD444",
  grupoGcmGoianiaUrl: "https://chat.whatsapp.com/EEE555",
};

describe("getGrupos", () => {
  it("lists every configured group in the default order", () => {
    expect(getGrupos(undefined, todos).map((g) => g.id)).toEqual(["pmgo", "pmsp", "pcmg", "pcto", "gcm-goiania"]);
  });

  it("hides groups without an invite link", () => {
    expect(getGrupos(undefined, { ...vazio, missaoGoiasUrl: todos.missaoGoiasUrl }).map((g) => g.id)).toEqual(["pmgo"]);
    expect(getGrupos(undefined, vazio)).toEqual([]);
  });

  it("moves the group named in ?g= to the top, ignoring unknown or hidden ones", () => {
    expect(getGrupos("pcto", todos).map((g) => g.id)).toEqual(["pcto", "pmgo", "pmsp", "pcmg", "gcm-goiania"]);
    expect(getGrupos("xyz", todos)[0]?.id).toBe("pmgo");
    expect(getGrupos("pcto", { ...todos, grupoPctoUrl: "" })[0]?.id).toBe("pmgo");
  });

  it("accepts only WhatsApp group invites", () => {
    expect(linkDeGrupo(" https://chat.whatsapp.com/AbC123 ")).toBe("https://chat.whatsapp.com/AbC123");
    expect(linkDeGrupo("https://wa.me/5562999999999")).toBe("");
    expect(linkDeGrupo("javascript:alert(1)")).toBe("");
    expect(linkDeGrupo("https://chat.whatsapp.com.evil.com/x")).toBe("");
    expect(linkDeGrupo("https://chat.whatsapp.com/AbC123?mode=ems_copy_t")).toBe("https://chat.whatsapp.com/AbC123?mode=ems_copy_t");
  });
});

describe("configured groups", () => {
  it("shows all five study groups with clean WhatsApp invites", async () => {
    const { CONFIG } = await import("@/config");
    const ids = getGrupos(undefined, CONFIG).map((g) => g.id);
    expect(ids).toEqual(["pmgo", "pmsp", "pcmg", "pcto", "gcm-goiania"]);
    for (const g of getGrupos(undefined, CONFIG)) expect(g.href).toMatch(/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+$/);
  });
});

describe("getOfertaPlataforma", () => {
  const base = { simuladosUrl: "https://exemplo.com.br/", cupomLancamento: { codigo: "lancamento15", desconto: "15%", validoAte: "2026-12-10" } };
  it("leva o cupom no link até o último dia", () => {
    expect(getOfertaPlataforma("2026-12-10", base)).toEqual({ href: "https://exemplo.com.br/?cupom=LANCAMENTO15", cupom: { codigo: "LANCAMENTO15", desconto: "15%", ate: "10/12" } });
  });
  it("depois da validade mostra só o link da plataforma", () => {
    expect(getOfertaPlataforma("2026-12-11", base)).toEqual({ href: "https://exemplo.com.br", cupom: null });
  });
  it("sem cupom ou com código estranho, sem selo", () => {
    expect(getOfertaPlataforma("2026-12-01", { ...base, cupomLancamento: { ...base.cupomLancamento, codigo: "" } })?.cupom).toBeNull();
    expect(getOfertaPlataforma("2026-12-01", { ...base, cupomLancamento: { ...base.cupomLancamento, codigo: "a&b=c" } })?.cupom).toBeNull();
  });
  it("sem plataforma configurada, sem card", () => {
    expect(getOfertaPlataforma("2026-12-01", { ...base, simuladosUrl: "" })).toBeNull();
    expect(getOfertaPlataforma("2026-12-01", { ...base, simuladosUrl: "javascript:alert(1)" })).toBeNull();
  });
  it("vira com a data UTC", () => {
    expect(hojeCupom(new Date("2026-12-10T23:59:00-03:00"))).toBe("2026-12-11");
  });
});
