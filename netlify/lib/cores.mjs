// As mudanças da loja no catálogo de tintas (Coral e Iquine), feitas no painel:
//   "cores" → { extras: [{ id, marca, nome, codigo, hex, familia }], ocultas: ["coral|Nome|código", …] }
// extras: cores que faltam no catálogo e a loja adicionou; ocultas: cores do catálogo que a loja
// retirou do site. O site junta isso ao catálogo (src/lib/catalogo.ts) e o painel mostra e muda.
import { loja } from "./comum.mjs";

export const MARCAS_TINTA = ["coral", "iquine"];

/** A chave de uma cor do catálogo: marca, nome e código (a Coral não tem código). */
export const chaveCor = (marca, nome, codigo) => `${marca}|${nome}|${codigo}`;

export async function lerCores() {
  const c = await loja().get("cores", { type: "json" });
  return { extras: c?.extras ?? [], ocultas: c?.ocultas ?? [] };
}

export const gravarCores = (c) => loja().setJSON("cores", { extras: c.extras, ocultas: c.ocultas });

/** O catálogo publicado (/cores.json), para conferir o que o painel manda. */
export async function catalogoDeCores(req) {
  const r = await fetch(new URL("/cores.json", req.url));
  return r.ok ? r.json() : null;
}
