// POST /api/admin/desfazer: volta o estoque para como estava antes do último salvamento. O próprio
// "desfazer" entra no histórico (com a lista de antes), então desfazer de novo refaz.
import { gravar, json, lerEstoque } from "./_estoque.js";

export async function onRequestPost({ env, data }) {
  const atual = await lerEstoque(env);
  const ultimo = atual.historico[0];
  if (!ultimo?.antes) return json({ erro: "Não há salvamento para desfazer" }, 409);
  return json(await gravar(env, data, atual, ultimo.antes, "desfez"));
}
