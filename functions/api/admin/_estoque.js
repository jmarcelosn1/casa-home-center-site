// O que as rotas do painel dividem: ler o estoque e o histórico do KV, validar uma lista e gravar uma
// versão nova guardando a anterior (para o "desfazer"). O arquivo começa com "_" e não exporta
// onRequest, então não vira rota: só é importado pelas rotas ao lado.

export { json } from "./_middleware.js";

/** Quantos salvamentos o histórico guarda (cada um com a lista de antes, para desfazer). */
const HISTORICO = 30;

export async function lerEstoque(env) {
  const [ids, atualizado, historico] = await Promise.all([
    env.ESTOQUE.get("ids", "json"),
    env.ESTOQUE.get("atualizado"),
    env.ESTOQUE.get("historico", "json"),
  ]);
  return { ids: ids ?? [], atualizado, historico: historico ?? [] };
}

/** O histórico para a tela: sem as listas guardadas (só o resumo de cada salvamento). */
export const resumo = (historico) => historico.map(({ antes, ...r }) => r);

/** Os códigos de peça que existem no site (public/pisos.json e as peças cadastradas pela loja). */
export async function codigosValidos(env, request) {
  const r = await env.ASSETS.fetch(new URL("/pisos.json", request.url));
  if (!r.ok) return null;
  const pisos = await r.json();
  const daLoja = (await env.ESTOQUE.get("pecas", "json")) ?? [];
  return new Set([...pisos, ...daLoja].map((p) => p.id));
}

/** Grava a lista nova e anota no histórico (com a lista anterior, para poder desfazer). */
export async function gravar(env, data, atual, novos, tipo = "salvou") {
  const antes = new Set(atual.ids);
  const depois = new Set(novos);
  const entraram = novos.filter((i) => !antes.has(i)).length;
  const sairam = atual.ids.filter((i) => !depois.has(i)).length;
  const agora = new Date().toISOString();
  const entrada = {
    quando: agora,
    tipo,
    total: novos.length,
    entraram,
    sairam,
    quem: data.quem,
    pais: data.pais,
    antes: atual.ids,
  };
  const historico = [entrada, ...atual.historico].slice(0, HISTORICO);
  await env.ESTOQUE.put("ids", JSON.stringify(novos));
  await env.ESTOQUE.put("atualizado", agora);
  await env.ESTOQUE.put("historico", JSON.stringify(historico));
  return { ok: true, ids: novos, total: novos.length, atualizado: agora, historico: resumo(historico) };
}
