// O estoque (as peças que a loja tem) e o histórico de salvamentos, com a lista de antes de cada um
// (para o "desfazer").
import { loja } from "./comum.mjs";

/** Quantos salvamentos o histórico guarda. */
const HISTORICO = 30;

export async function lerEstoque() {
  const store = loja();
  const [estoque, historico] = await Promise.all([
    store.get("estoque", { type: "json" }),
    store.get("historico", { type: "json" }),
  ]);
  return { ids: estoque?.ids ?? [], atualizado: estoque?.atualizado ?? null, historico: historico ?? [] };
}

/** O histórico para a tela: sem as listas guardadas (só o resumo de cada salvamento). */
export const resumo = (historico) => historico.map(({ antes, ...r }) => r);

/** As peças que existem no site, código → nome (o /pisos.json publicado e as peças cadastradas pela loja). */
export async function pecasDoSite(req) {
  const r = await fetch(new URL("/pisos.json", req.url));
  if (!r.ok) return null;
  const pisos = await r.json();
  const daLoja = (await loja().get("pecas", { type: "json" })) ?? [];
  return new Map([...pisos, ...daLoja].map((p) => [p.id, p.nome]));
}

/** Grava a lista nova e anota no histórico (com a lista anterior, para poder desfazer). */
export async function gravar(pessoa, atual, novos, tipo = "salvou") {
  const antes = new Set(atual.ids);
  const depois = new Set(novos);
  const entraram = novos.filter((i) => !antes.has(i));
  const sairam = atual.ids.filter((i) => !depois.has(i));
  const agora = new Date().toISOString();
  const entrada = {
    quando: agora,
    tipo,
    total: novos.length,
    entraram: entraram.length,
    sairam: sairam.length,
    quem: pessoa.quem,
    antes: atual.ids,
  };
  const historico = [entrada, ...atual.historico].slice(0, HISTORICO);
  const store = loja();
  await store.setJSON("estoque", { ids: novos, atualizado: agora });
  await store.setJSON("historico", historico);
  return {
    resposta: { ok: true, ids: novos, total: novos.length, atualizado: agora, historico: resumo(historico) },
    entraram,
    sairam,
  };
}
