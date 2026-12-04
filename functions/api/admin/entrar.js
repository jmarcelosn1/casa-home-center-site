// POST /api/admin/entrar: a senha já foi conferida na porta (_middleware.js). Devolve o estoque salvo e
// o histórico, para o painel abrir já com tudo.
import { json, lerEstoque, resumo } from "./_estoque.js";

export async function onRequestPost({ env, data }) {
  const { ids, atualizado, historico } = await lerEstoque(env);
  return json({ ok: true, ids, atualizado, historico: resumo(historico), quem: data.quem });
}
