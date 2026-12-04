// O painel (/admin) fala com esta função, em /api/admin/<ação>. Todo pedido passa primeiro pela porta
// (netlify/lib/porta.mjs: só POST, só do próprio site, senha, trava de 15 minutos) e depois vai para a
// ação. As ações que mudam alguma coisa ficam anotadas no registro do painel.
//   entrar     { login? }  devolve o estoque e o histórico (login: true anota a entrada no registro)
//   estoque    { ids }     grava a lista de peças em estoque (só códigos que existem no site)
//   desfazer               volta o estoque para antes do último salvamento
//   pecas      { acao: "salvar", peca, fotos } | { acao: "apagar", id }   peças cadastradas pela loja
//   registro               o registro do painel (quem entrou, senhas erradas, bloqueios, mudanças)
//   cores      { acao: "retirar" | "voltar" | "adicionar" | "apagar", … }   cores de tinta do site
//   lojas      { loja, modo }   o aviso "Aberta / Fechada" de cada loja no site (auto, aberta, fechada, oculta)
import { json, loja } from "../lib/comum.mjs";
import { catalogoDeCores, chaveCor, gravarCores, lerCores, MARCAS_TINTA } from "../lib/cores.mjs";
import { gravarLojas, LOJAS_IDS, lerLojas, MODOS } from "../lib/lojas.mjs";
import { gravar, lerEstoque, pecasDoSite, resumo } from "../lib/estoque.mjs";
import { ACABAMENTOS, apagarFotos, caminhoFoto, deBase64, ESTILOS, guardarFoto, lerPecas, MAX_FOTO, TIPOS, tipoDaFoto } from "../lib/pecas.mjs";
import { porta } from "../lib/porta.mjs";
import { anotar, lerRegistro } from "../lib/registro.mjs";

const lerCorpo = async (req) => {
  try {
    return (await req.json()) ?? {};
  } catch {
    return null;
  }
};

/** "32A13, 62HDA39 e mais 4": os nomes das peças que entraram ou saíram, para o registro. */
function nomes(ids, mapa) {
  const n = ids.map((i) => mapa?.get(i) ?? i);
  return n.length > 6 ? `${n.slice(0, 6).join(", ")} e mais ${n.length - 6}` : n.join(", ");
}
const mudancas = (entraram, sairam, mapa) =>
  [entraram.length && `entraram ${nomes(entraram, mapa)}`, sairam.length && `saíram ${nomes(sairam, mapa)}`]
    .filter(Boolean)
    .join(" · ") || "sem mudança";

async function entrar(req, pessoa) {
  const corpo = await lerCorpo(req);
  if (corpo?.login) await anotar(pessoa, "entrou");
  const { ids, atualizado, historico } = await lerEstoque();
  return json({ ok: true, ids, atualizado, historico: resumo(historico) });
}

async function estoque(req, pessoa) {
  const corpo = await lerCorpo(req);
  const ids = corpo?.ids;
  if (!Array.isArray(ids) || ids.length > 2000 || !ids.every((i) => typeof i === "string" && /^[a-z]+-\d+$/.test(i)))
    return json({ erro: "Lista inválida" }, 400);
  const mapa = await pecasDoSite(req);
  const novos = [...new Set(ids)];
  if (mapa && novos.some((i) => !mapa.has(i))) return json({ erro: "A lista tem peça que não existe no site" }, 400);
  const { resposta, entraram, sairam } = await gravar(pessoa, await lerEstoque(), novos);
  await anotar(pessoa, "salvou o estoque", `${novos.length} em estoque · ${mudancas(entraram, sairam, mapa)}`);
  return json(resposta);
}

async function desfazer(req, pessoa) {
  const atual = await lerEstoque();
  const ultimo = atual.historico[0];
  if (!ultimo?.antes) return json({ erro: "Não há salvamento para desfazer" }, 409);
  const { resposta, entraram, sairam } = await gravar(pessoa, atual, ultimo.antes, "desfez");
  await anotar(pessoa, "desfez", `${ultimo.antes.length} em estoque · ${mudancas(entraram, sairam, await pecasDoSite(req))}`);
  return json(resposta);
}

/** Põe ou tira a peça do estoque (e anota no histórico), se mudou. */
async function marcarEstoque(pessoa, id, emEstoque, tipo) {
  const atual = await lerEstoque();
  if (atual.ids.includes(id) === emEstoque) return;
  const novos = emEstoque ? [...atual.ids, id] : atual.ids.filter((i) => i !== id);
  await gravar(pessoa, atual, novos, tipo);
}

const texto = (v, max) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const medida = (v) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= 5 && n <= 300 ? n : null;
};
const cor = (v) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : null);

/** Confere uma foto (de verdade, tamanho razoável); devolve os bytes e o tipo, ou o erro em texto. */
function conferirFoto(qual, foto) {
  const bytes = deBase64(foto?.dados);
  if (!bytes) return { erro: `A foto (${qual}) veio estragada` };
  if (bytes.length > MAX_FOTO[qual]) return { erro: `A foto (${qual}) é grande demais` };
  const tipo = tipoDaFoto(bytes);
  if (!tipo) return { erro: `O arquivo (${qual}) não é uma foto` };
  return { bytes, tipo };
}

async function pecas(req, pessoa) {
  const corpo = await lerCorpo(req);
  if (!corpo) return json({ erro: "Pedido inválido" }, 400);
  const lista = await lerPecas();
  const store = loja();

  if (corpo.acao === "apagar") {
    const id = typeof corpo.id === "string" ? corpo.id : "";
    const peca = lista.find((p) => p.id === id);
    if (!peca) return json({ erro: "Peça não encontrada" }, 404);
    await store.setJSON("pecas", lista.filter((p) => p.id !== id));
    await apagarFotos(id);
    await marcarEstoque(pessoa, id, false, "apagou peça");
    await anotar(pessoa, "apagou peça", `${peca.nome} (${peca.formato} cm)`);
    return json({ ok: true, pecas: await lerPecas() });
  }

  if (corpo.acao !== "salvar") return json({ erro: "Ação inválida" }, 400);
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

  const antiga = typeof e.id === "string" ? lista.find((p) => p.id === e.id) : null;
  if (e.id && !antiga) return json({ erro: "Peça não encontrada" }, 404);
  const fotoNova = !!(fotos.mini && fotos.grande);
  if (!antiga && !fotoNova) return json({ erro: "Falta a foto da peça" }, 400);

  // confere todas as fotos antes de gravar qualquer coisa
  const conferidas = {};
  for (const qual of [...(fotoNova ? ["mini", "grande"] : []), ...(fotos.ambiente ? ["ambiente"] : [])]) {
    const f = conferirFoto(qual, fotos[qual]);
    if (f.erro) return json({ erro: f.erro }, 400);
    conferidas[qual] = f;
  }

  const id = antiga?.id ?? `m-${lista.reduce((maior, p) => Math.max(maior, Number(p.id.slice(2)) || 0), 0) + 1}`;
  const versao = (antiga?.versao ?? 0) + (fotoNova || fotos.ambiente ? 1 : 0);
  for (const [qual, f] of Object.entries(conferidas)) await guardarFoto(id, qual, f.bytes, f.tipo);
  let temAmbiente = !!antiga?.ambiente;
  if (conferidas.ambiente) temAmbiente = true;
  else if (fotos.tirarAmbiente) {
    await store.delete(`foto/${id}/ambiente`);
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
  const nova = antiga ? lista.map((p) => (p.id === id ? peca : p)) : [...lista, peca];
  await store.setJSON("pecas", nova);
  await marcarEstoque(pessoa, id, !!e.estoque, antiga ? "editou peça" : "cadastrou peça");
  await anotar(
    pessoa,
    antiga ? "editou peça" : "cadastrou peça",
    `${nome} (${peca.formato} cm)${fotoNova ? " · foto nova" : ""}${e.estoque ? " · em estoque" : ""}`,
  );
  return json({ ok: true, peca, pecas: nova });
}

async function registro() {
  return json({ ok: true, registro: await lerRegistro() });
}

const FAMILIAS = ["brancos", "cinzas", "beges", "amarelos", "laranjas", "vermelhos", "violetas", "azuis", "verdes"];
const nomeMarca = (m) => (m === "coral" ? "Coral" : "Iquine");
const descreverCor = (marca, nome, codigo) => `${nome}${codigo ? ` ${codigo}` : ""} (${nomeMarca(marca)})`;

/**
  Cores de tinta: retirar do site uma cor do catálogo (e voltar com ela), adicionar uma cor que falta
  no catálogo (e apagar).
    { acao: "retirar" | "voltar", marca, nome, codigo }
    { acao: "adicionar", cor: { marca, nome, codigo, hex, familia } }
    { acao: "apagar", id }
*/
async function cores(req, pessoa) {
  const corpo = await lerCorpo(req);
  if (!corpo) return json({ erro: "Pedido inválido" }, 400);
  const atual = await lerCores();
  const catalogo = await catalogoDeCores(req);
  const doCatalogo = (marca) => catalogo?.[marca] ?? [];

  if (corpo.acao === "retirar" || corpo.acao === "voltar") {
    const { marca, nome, codigo } = corpo;
    if (!MARCAS_TINTA.includes(marca) || typeof nome !== "string" || typeof codigo !== "string")
      return json({ erro: "Cor inválida" }, 400);
    if (catalogo && !doCatalogo(marca).some(([n, c]) => n === nome && c === codigo))
      return json({ erro: "Essa cor não está no catálogo" }, 400);
    const ocultas = new Set(atual.ocultas);
    if (corpo.acao === "retirar") ocultas.add(chaveCor(marca, nome, codigo));
    else ocultas.delete(chaveCor(marca, nome, codigo));
    const novo = { extras: atual.extras, ocultas: [...ocultas] };
    await gravarCores(novo);
    await anotar(pessoa, corpo.acao === "retirar" ? "retirou cor" : "voltou cor", descreverCor(marca, nome, codigo));
    return json({ ok: true, ...novo });
  }

  if (corpo.acao === "adicionar") {
    const c = corpo.cor ?? {};
    const nome = texto(c.nome, 40);
    const codigo = texto(c.codigo, 12);
    const hex = cor(c.hex)?.toUpperCase();
    if (!MARCAS_TINTA.includes(c.marca)) return json({ erro: "Escolha a marca (Coral ou Iquine)" }, 400);
    if (!nome) return json({ erro: "Falta o nome da cor" }, 400);
    if (codigo && !/^[A-Za-z0-9 .\-/]+$/.test(codigo)) return json({ erro: "Código inválido (use letras e números)" }, 400);
    if (!hex) return json({ erro: "Escolha a cor" }, 400);
    if (!FAMILIAS.includes(c.familia)) return json({ erro: "Escolha a família da cor" }, 400);
    const igual = (n) => n.toLowerCase() === nome.toLowerCase();
    const ja = doCatalogo(c.marca).find(([n]) => igual(n));
    if (ja && !atual.ocultas.includes(chaveCor(c.marca, ja[0], ja[1])))
      return json({ erro: `Essa cor já está no catálogo da ${nomeMarca(c.marca)}` }, 400);
    if (atual.extras.some((x) => x.marca === c.marca && igual(x.nome)))
      return json({ erro: "Essa cor já foi adicionada" }, 400);
    if (atual.extras.length >= 500) return json({ erro: "Limite de 500 cores adicionadas" }, 400);
    const id = `x-${atual.extras.reduce((maior, x) => Math.max(maior, Number(x.id.slice(2)) || 0), 0) + 1}`;
    const nova = { id, marca: c.marca, nome, codigo, hex, familia: c.familia };
    const novo = { extras: [...atual.extras, nova], ocultas: atual.ocultas };
    await gravarCores(novo);
    await anotar(pessoa, "adicionou cor", `${descreverCor(c.marca, nome, codigo)} · ${hex}`);
    return json({ ok: true, cor: nova, ...novo });
  }

  if (corpo.acao === "apagar") {
    const alvo = atual.extras.find((x) => x.id === corpo.id);
    if (!alvo) return json({ erro: "Cor não encontrada" }, 404);
    const novo = { extras: atual.extras.filter((x) => x.id !== alvo.id), ocultas: atual.ocultas };
    await gravarCores(novo);
    await anotar(pessoa, "apagou cor", descreverCor(alvo.marca, alvo.nome, alvo.codigo));
    return json({ ok: true, ...novo });
  }

  return json({ erro: "Ação inválida" }, 400);
}

const NOME_LOJA = { itapecuru: "Itapecuru-Mirim", miranda: "Miranda do Norte" };
const NOME_MODO = { auto: "pelo horário", aberta: "aberta", fechada: "fechada", oculta: "sem aviso" };

/** O aviso de uma loja no site: { loja: "miranda", modo: "fechada" }. */
async function lojas(req, pessoa) {
  const corpo = await lerCorpo(req);
  if (!corpo || !LOJAS_IDS.includes(corpo.loja) || !MODOS.includes(corpo.modo))
    return json({ erro: "Escolha inválida" }, 400);
  const novo = { ...(await lerLojas()), [corpo.loja]: corpo.modo };
  await gravarLojas(novo);
  await anotar(pessoa, "mudou loja", `${NOME_LOJA[corpo.loja]}: ${NOME_MODO[corpo.modo]}`);
  return json({ ok: true, lojas: novo });
}

const ACOES = { entrar, estoque, desfazer, pecas, registro, cores, lojas };

export default async (req, context) => {
  const acao = ACOES[context.params?.acao] ? context.params.acao : null;
  if (!acao) return json({ erro: "Não encontrado" }, 404);
  const pessoa = await porta(req, context, acao);
  if (pessoa instanceof Response) return pessoa;
  return ACOES[acao](req, pessoa);
};

export const config = {
  path: "/api/admin/:acao",
  // limite da própria Netlify, antes de a função rodar: 30 pedidos por minuto por endereço
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
