// GET /api/lojas: o aviso de cada loja escolhido no painel ("auto", "aberta", "fechada" ou "oculta").
// É pública: o site usa para mostrar "Aberta agora" ou "Fechada". Mudar só pelo painel (/api/admin/lojas).
import { json, naoPermitido } from "../lib/comum.mjs";
import { lerLojas } from "../lib/lojas.mjs";

export default async (req) => {
  if (req.method !== "GET" && req.method !== "HEAD") return naoPermitido("GET");
  return json(await lerLojas());
};

export const config = { path: "/api/lojas" };
