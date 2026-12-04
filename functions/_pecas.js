// As peças que a loja cadastra pelo painel (as que não estão no site do fabricante). O arquivo começa
// com "_" e não exporta onRequest: não vira rota, só é importado pelas rotas.
//
// Onde ficam (no KV ESTOQUE, o mesmo do estoque):
//   "pecas"                  a lista das peças, no mesmo formato das do catálogo (src/data/pisos.ts)
//   "peca-foto:<id>:mini"    a foto pequena (grade de peças)       → /img/pisos/extra/<id>-v<n>.webp
//   "peca-foto:<id>:grande"  a foto grande (peça em 3D e ampliada) → /img/pisos/peca/extra/<id>-v<n>.webp
//   "peca-foto:<id>:ambiente" a foto no ambiente (opcional)        → /img/pisos/extra/<id>-v<n>-ambiente.webp
// Os endereços seguem o mesmo jeito das fotos do catálogo (o site monta /img/<foto>.webp e troca
// "pisos/" por "pisos/peca/" para a grande), então o site mostra estas peças sem mudar nada. O "-v<n>"
// muda quando a foto é trocada, e a foto pode ficar guardada no navegador para sempre.

export const json = (dados, status = 200, extra = {}) =>
  new Response(JSON.stringify(dados), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      ...extra,
    },
  });

export const TIPOS = ["porcelanato", "piso", "revestimento"];
export const ACABAMENTOS = ["polido", "brilhante", "acetinado", "natural", "granilhado"];
export const ESTILOS = ["madeira", "marmore", "cimento", "pedra", "liso"];

/** Tamanho máximo de cada foto, já reduzida no painel (em bytes). */
export const MAX_FOTO = { mini: 400_000, grande: 3_000_000, ambiente: 3_000_000 };

export async function lerPecas(env) {
  return (await env.ESTOQUE.get("pecas", "json")) ?? [];
}

export const caminhoFoto = (id, versao) => `pisos/extra/${id}-v${versao}`;

/** Só aceita foto de verdade (WebP, JPEG ou PNG), pelo começo do arquivo, e devolve o tipo. */
export function tipoDaFoto(bytes) {
  const b = bytes;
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
    const bin = atob(texto);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

/** Entrega uma foto guardada (para as rotas /img/pisos/extra e /img/pisos/peca/extra). */
export async function servirFoto(env, nome, grande) {
  const m = /^(m-\d+)-v\d+(-ambiente)?\.webp$/.exec(nome ?? "");
  if (!env.ESTOQUE || !m || (grande && m[2])) return new Response("Não encontrada", { status: 404 });
  const tipo = grande ? "grande" : m[2] ? "ambiente" : "mini";
  const { value, metadata } = await env.ESTOQUE.getWithMetadata(`peca-foto:${m[1]}:${tipo}`, "arrayBuffer");
  if (!value) return new Response("Não encontrada", { status: 404 });
  return new Response(value, {
    headers: {
      "content-type": metadata?.tipo ?? "image/webp",
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
    },
  });
}
