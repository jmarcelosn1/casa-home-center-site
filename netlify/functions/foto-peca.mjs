// As fotos das peças cadastradas pelo painel (netlify/lib/pecas.mjs):
//   /img/pisos/extra/<id>-v<n>.webp e …-ambiente.webp   a pequena e a do ambiente
//   /img/pisos/peca/extra/<id>-v<n>.webp                a grande (peça em 3D e foto ampliada)
import { naoPermitido } from "../lib/comum.mjs";
import { servirFoto } from "../lib/pecas.mjs";

export default async (req, context) => {
  if (req.method !== "GET" && req.method !== "HEAD") return naoPermitido("GET");
  return servirFoto(context.params?.nome, new URL(req.url).pathname.startsWith("/img/pisos/peca/"));
};

export const config = { path: ["/img/pisos/extra/:nome", "/img/pisos/peca/extra/:nome"] };
