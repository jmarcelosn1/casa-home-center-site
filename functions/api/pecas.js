// GET /api/pecas: as peças que a loja cadastrou pelo painel (functions/_pecas.js), para o site juntar
// ao catálogo. É pública, como o estoque: as peças aparecem no próprio site.
import { json, lerPecas } from "../_pecas.js";

export async function onRequestGet({ env }) {
  if (!env.ESTOQUE) return json([]);
  return json(await lerPecas(env));
}
