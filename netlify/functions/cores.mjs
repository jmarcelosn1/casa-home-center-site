// GET /api/cores: as cores que a loja adicionou e as que retirou do catálogo de tintas (pelo painel).
// É pública, como o estoque: o site junta isso ao catálogo da Coral e da Iquine (src/lib/catalogo.ts).
import { json, naoPermitido } from "../lib/comum.mjs";
import { lerCores } from "../lib/cores.mjs";

export default async (req) => {
  if (req.method !== "GET" && req.method !== "HEAD") return naoPermitido("GET");
  return json(await lerCores());
};

export const config = { path: "/api/cores" };
