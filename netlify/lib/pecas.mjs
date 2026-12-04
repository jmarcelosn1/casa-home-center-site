// As peças que a loja cadastra pelo painel (as que não estão no site do fabricante) e as fotos delas.
// Os endereços das fotos seguem o jeito das fotos do catálogo (o site monta /img/<foto>.webp e troca
// "pisos/" por "pisos/peca/" para a grande), então o site mostra estas peças sem mudar nada:
//   foto pequena (grade)        /img/pisos/extra/<id>-v<n>.webp           → "foto/<id>/mini"
//   foto grande (3D, ampliada)  /img/pisos/peca/extra/<id>-v<n>.webp      → "foto/<id>/grande"
//   foto no ambiente (opcional) /img/pisos/extra/<id>-v<n>-ambiente.webp  → "foto/<id>/ambiente"
// O "-v<n>" muda quando a foto é trocada, e a foto pode ficar guardada no navegador para sempre.
import { loja } from "./comum.mjs";

export const TIPOS = ["porcelanato", "piso", "revestimento"];
export const ACABAMENTOS = ["polido", "brilhante", "acetinado", "natural", "granilhado"];
export const ESTILOS = ["madeira", "marmore", "cimento", "pedra", "liso"];

/** Tamanho máximo de cada foto, já reduzida no painel (em bytes). */
export const MAX_FOTO = { mini: 400_000, grande: 3_000_000, ambiente: 3_000_000 };

export async function lerPecas() {
  return (await loja().get("pecas", { type: "json" })) ?? [];
}

export const caminhoFoto = (id, versao) => `pisos/extra/${id}-v${versao}`;

/** Só aceita foto de verdade (WebP, JPEG ou PNG), pelo começo do arquivo, e devolve o tipo. */
export function tipoDaFoto(b) {
  if (b.length > 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50)
    return "image/webp";
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  return null;
}

/** Base64 → bytes (ou null se não for base64 válido). */
export function deBase64(texto) {
  if (typeof texto !== "string" || !/^[A-Za-z0-9+/]+={0,2}$/.test(texto)) return null;
  try {
    return new Uint8Array(Buffer.from(texto, "base64"));
  } catch {
    return null;
  }
}

export const guardarFoto = (id, qual, bytes, tipo) => loja().set(`foto/${id}/${qual}`, new Blob([bytes], { type: tipo }));
export const apagarFotos = (id) => Promise.all(["mini", "grande", "ambiente"].map((q) => loja().delete(`foto/${id}/${q}`)));

/** Entrega uma foto guardada (para /img/pisos/extra/… e /img/pisos/peca/extra/…). */
export async function servirFoto(nome, grande) {
  const m = /^(m-\d+)-v\d+(-ambiente)?\.webp$/.exec(nome ?? "");
  if (!m || (grande && m[2])) return new Response("Não encontrada", { status: 404 });
  const qual = grande ? "grande" : m[2] ? "ambiente" : "mini";
  const dados = await loja().get(`foto/${m[1]}/${qual}`, { type: "arrayBuffer" });
  if (!dados) return new Response("Não encontrada", { status: 404 });
  return new Response(dados, {
    headers: {
      "content-type": tipoDaFoto(new Uint8Array(dados)) ?? "image/webp",
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
    },
  });
}
