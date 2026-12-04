// GET /api/pecas: as peças que a loja cadastrou pelo painel, para o site juntar ao catálogo. É pública,
// como o estoque: as peças aparecem no próprio site.
import { json, naoPermitido } from "../lib/comum.mjs";
import { lerPecas } from "../lib/pecas.mjs";

export default async (req) => {
  if (req.method !== "GET" && req.method !== "HEAD") return naoPermitido("GET");
  return json(await lerPecas());
};

export const config = { path: "/api/pecas" };
