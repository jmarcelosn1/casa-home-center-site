// GET /api/estoque: a lista de códigos em estoque, para o site separar "Em estoque" de "Para pedido".
// É pública de propósito (o estoque aparece no próprio site). Gravar só pelo painel (/api/admin/estoque).
import { json, naoPermitido } from "../lib/comum.mjs";
import { lerEstoque } from "../lib/estoque.mjs";

export default async (req) => {
  if (req.method !== "GET" && req.method !== "HEAD") return naoPermitido("GET");
  const { ids, atualizado } = await lerEstoque();
  return json({ ids, atualizado });
};

export const config = { path: "/api/estoque" };
