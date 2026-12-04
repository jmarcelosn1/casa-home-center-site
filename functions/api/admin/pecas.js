// POST /api/admin/pecas: cadastra, edita ou apaga uma peça da loja (a senha já foi conferida na porta,
// _middleware.js). As fotos chegam já reduzidas pelo painel, em base64; aqui elas são conferidas (tem
// de ser foto de verdade e de tamanho razoável) e guardadas no KV (ver functions/_pecas.js).
//   { acao: "salvar", peca: { id?, nome, tipo, a, b, acabamento, estilo, colecao, base, detalhe, estoque },
//     fotos: { mini?, grande?, ambiente? (cada uma { dados: base64 }), tirarAmbiente? } }
//   { acao: "apagar", id }
import { ACABAMENTOS, caminhoFoto, deBase64, ESTILOS, json, lerPecas, MAX_FOTO, TIPOS, tipoDaFoto } from "../../_pecas.js";
import { gravar, lerEstoque } from "./_estoque.js";

const texto = (v, max) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const medida = (v) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= 5 && n <= 300 ? n : null;
};
const cor = (v) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : null);

/** Confere e guarda uma foto; devolve o erro em texto, ou null. */
async function guardarFoto(env, id, qual, foto) {
  const bytes = deBase64(foto?.dados);
  if (!bytes) return `A foto (${qual}) veio estragada`;
  if (bytes.length > MAX_FOTO[qual]) return `A foto (${qual}) é grande demais`;
  const tipo = tipoDaFoto(bytes);
  if (!tipo) return `O arquivo (${qual}) não é uma foto`;
  await env.ESTOQUE.put(`peca-foto:${id}:${qual}`, bytes, { metadata: { tipo } });
  return null;
}

/** Põe ou tira a peça do estoque (e anota no histórico), se mudou. */
async function marcarEstoque(env, data, id, emEstoque, tipo) {
  const atual = await lerEstoque(env);
  const tem = atual.ids.includes(id);
  if (tem === emEstoque) return;
  const novos = emEstoque ? [...atual.ids, id] : atual.ids.filter((i) => i !== id);
  await gravar(env, data, atual, novos, tipo);
}

export async function onRequestPost({ request, env, data }) {
  let corpo;
  try {
    corpo = await request.json();
  } catch {
    return json({ erro: "Pedido inválido" }, 400);
  }
  const pecas = await lerPecas(env);

  if (corpo?.acao === "apagar") {
    const id = typeof corpo.id === "string" ? corpo.id : "";
    const peca = pecas.find((p) => p.id === id);
    if (!peca) return json({ erro: "Peça não encontrada" }, 404);
    await env.ESTOQUE.put("pecas", JSON.stringify(pecas.filter((p) => p.id !== id)));
    await Promise.all(["mini", "grande", "ambiente"].map((q) => env.ESTOQUE.delete(`peca-foto:${id}:${q}`)));
    await marcarEstoque(env, data, id, false, "apagou peça");
    return json({ ok: true, pecas: await lerPecas(env) });
  }

  if (corpo?.acao !== "salvar") return json({ erro: "Ação inválida" }, 400);
  const e = corpo.peca ?? {};
  const fotos = corpo.fotos ?? {};
  const nome = texto(e.nome, 60);
  const a = medida(e.a);
  const b = medida(e.b);
  const base = cor(e.base);
  const detalhe = cor(e.detalhe) ?? base;
  if (!nome) return json({ erro: "Falta o nome da peça" }, 400);
  if (!TIPOS.includes(e.tipo)) return json({ erro: "Tipo inválido" }, 400);
  if (!ACABAMENTOS.includes(e.acabamento)) return json({ erro: "Acabamento inválido" }, 400);
  if (!ESTILOS.includes(e.estilo)) return json({ erro: "Estilo inválido" }, 400);
  if (!a || !b) return json({ erro: "Tamanho inválido (use centímetros, de 5 a 300)" }, 400);
  if (!base) return json({ erro: "Cor da peça inválida" }, 400);

  const antiga = typeof e.id === "string" ? pecas.find((p) => p.id === e.id) : null;
  if (e.id && !antiga) return json({ erro: "Peça não encontrada" }, 404);
  const fotoNova = !!(fotos.mini && fotos.grande);
  if (!antiga && !fotoNova) return json({ erro: "Falta a foto da peça" }, 400);

  const id =
    antiga?.id ?? `m-${pecas.reduce((maior, p) => Math.max(maior, Number(p.id.slice(2)) || 0), 0) + 1}`;
  const versao = (antiga?.versao ?? 0) + (fotoNova || fotos.ambiente ? 1 : 0);
  if (fotoNova) {
    for (const qual of ["mini", "grande"]) {
      const erro = await guardarFoto(env, id, qual, fotos[qual]);
      if (erro) return json({ erro }, 400);
    }
  }
  let temAmbiente = !!antiga?.ambiente;
  if (fotos.ambiente) {
    const erro = await guardarFoto(env, id, "ambiente", fotos.ambiente);
    if (erro) return json({ erro }, 400);
    temAmbiente = true;
  } else if (fotos.tirarAmbiente) {
    await env.ESTOQUE.delete(`peca-foto:${id}:ambiente`);
    temAmbiente = false;
  }

  const peca = {
    id,
    nome,
    tipo: e.tipo,
    material: e.tipo === "porcelanato" ? "porcelanato" : "ceramica",
    colecao: texto(e.colecao, 40),
    estilo: e.estilo,
    acabamento: e.acabamento,
    formato: `${Math.min(a, b)} × ${Math.max(a, b)}`,
    local: "",
    foto: caminhoFoto(id, versao),
    ambiente: temAmbiente ? `${caminhoFoto(id, versao)}-ambiente` : null,
    lisa: false,
    // a foto está em pé (o painel mede ao preparar a foto): o 3D mostra a peça em pé, como a foto
    emPe: e.emPe === true,
    lancamento: false,
    base,
    detalhe,
    versao,
    daLoja: true,
  };
  const lista = antiga ? pecas.map((p) => (p.id === id ? peca : p)) : [...pecas, peca];
  await env.ESTOQUE.put("pecas", JSON.stringify(lista));
  await marcarEstoque(env, data, id, !!e.estoque, antiga ? "editou peça" : "cadastrou peça");
  return json({ ok: true, peca, pecas: lista });
}
