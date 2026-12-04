// Baixa todos os pisos da Gaudi Porcelanato e da Cerâmica Almeida (as linhas que a loja vende) e grava
// src/data/pisos-marcas.json, que o simulador de pisos e a busca usam. Rode de novo quando as marcas
// lançarem produtos: npm run pisos
//
// De cada produto: nome, marca, coleção/linha, acabamento, formato e local de uso, como no site da
// marca. A foto da peça vira uma miniatura em public/img/pisos/ (o site só carrega imagens do próprio
// domínio) e dela saem as duas cores que o simulador desenha: o fundo e o veio/fibra.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const SAIDA = "src/data/pisos-marcas.json";
const PASTA = "public/img/pisos";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36";
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function baixar(url, tentativas = 5, binario = false) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { headers: { "user-agent": UA } });
      if (!r.ok) throw new Error(`${url} respondeu ${r.status}`);
      return binario ? Buffer.from(await r.arrayBuffer()) : await r.text();
    } catch (erro) {
      if (i >= tentativas) throw erro;
      await espera(1500 * i);
    }
  }
}

/** O texto da página em linhas, sem as tags. */
const linhas = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]*>/g, "\n")
    .split("\n")
    .map((l) => l.replace(/&nbsp;/g, " ").trim())
    .filter(Boolean);

/** O valor da primeira linha que começa com o rótulo (na mesma linha, depois de ":", ou na de baixo). */
function campo(ls, rotulo) {
  const re = new RegExp(`^${rotulo}\\s*:?\\s*(.*)$`, "i");
  for (let i = 0; i < ls.length; i++) {
    const m = ls[i].match(re);
    if (m) return (m[1] || ls[i + 1] || "").replace(/^:\s*/, "").trim();
  }
  return "";
}

// ---------- listas de produtos ----------

/**
  As peças que os fabricantes marcam como lançamento (o site mostra o selo "Lançamento"): a Gaudi põe
  o selo em cada peça nova nas páginas de coleção; a Almeida tem a página /lancamentos.
*/
const LANCAMENTOS = new Set();

async function linksGaudi() {
  const base = "https://www.gaudiporcelanato.com.br";
  const html = await baixar(`${base}/produtos.html?idioma=pt-br`);
  const colecoes = [...new Set(html.match(/\/produtos-por-colecao\/\d+\/[a-z0-9-]+\.html/g) ?? [])];
  const links = new Set();
  for (const c of colecoes) {
    for (let p = 1; p <= 20; p++) {
      const h = await baixar(`${base}${c}${p > 1 ? `?page=${p}` : ""}`);
      const antes = links.size;
      for (const l of h.match(/https:\/\/www\.gaudiporcelanato\.com\.br\/produto\/\d+\/\d+\/[^"']+\.html/g) ??
        [])
        links.add(l);
      // cada peça da lista é um bloco: o selo de lançamento fica dentro dele
      for (const bloco of h.split('class="col-md-4 mb-5').slice(1)) {
        const id = (bloco.match(/\/produto\/\d+\/(\d+)\//) ?? [])[1];
        if (id && bloco.includes("selo-lancamento") && !/selo-lancamento"[^>]*display:\s*none/.test(bloco))
          LANCAMENTOS.add(`p-${id}`);
      }
      if (links.size === antes) break;
    }
  }
  return [...links];
}

async function linksAlmeida() {
  const base = "https://www.ceramicaalmeida.com.br";
  const links = new Set();
  const paginas = ["/produtos", "/produtos-por-tipo/ceramica/8", "/produtos-por-tipo/prime/10"];
  for (let n = 1; n <= 30; n++) paginas.push(`/produtos/${n}`);
  for (const p of paginas) {
    const h = await baixar(`${base}${p}`);
    const achados =
      h.match(/https:\/\/www\.ceramicaalmeida\.com\.br\/produto\/[a-z0-9-]+\/[a-z0-9-]+\/\d+/g) ?? [];
    if (!achados.length && /\/produtos\/\d+$/.test(p)) break;
    for (const l of achados) links.add(l);
  }
  const novos = await baixar(`${base}/lancamentos`);
  for (const m of novos.matchAll(
    /https:\/\/www\.ceramicaalmeida\.com\.br\/produto\/[a-z0-9-]+\/[a-z0-9-]+\/(\d+)/g,
  ))
    LANCAMENTOS.add(`c-${m[1]}`);
  return [...links];
}

// ---------- classificação ----------

/** O visual (estilo do simulador) pela coleção da Gaudi ou linha da Almeida. */
function estilo(colecao) {
  const c = colecao.toLowerCase();
  if (/bosco|madeira/.test(c)) return "madeira";
  if (/palazzo|marmor/.test(c)) return "marmore";
  if (/citta|cimento/.test(c)) return "cimento";
  if (/pietre|pedra/.test(c)) return "pedra";
  return "liso";
}

/** Acabamento pelo texto do site ou pela sigla no fim do nome (PL, AC, NT, GR). */
function acabamento(texto, nome) {
  const t = `${texto} ${nome}`.toLowerCase();
  if (/granilh|\bgr\b|antiderrap|r11|externa/.test(t)) return "granilhado";
  if (/acetin|\bac\b|satin/.test(t)) return "acetinado";
  if (/brilh/.test(t)) return "brilhante";
  if (/polid|\bpl\b/.test(t)) return "polido";
  return "natural";
}

// ---------- foto e cores ----------

/** O lado maior sobre o menor (1 = quadrada), de uma foto ou de um formato "32 × 62". */
const esticada = (w, h) => Math.max(w, h) / Math.min(w, h);
const doFormato = (formato) => {
  const [a, b] = (formato ?? "").split("×").map((n) => Number.parseFloat(n));
  return a && b ? esticada(a, b) : null;
};

/*
  A foto da marca é a peça sobre um fundo claro: corta a borda para sobrar só a peça. Só que o corte vai
  pela cor do canto, e em peça clara sobre fundo claro ele erra dos dois jeitos: come parte da peça (a
  Snow 120 × 120 virava uma faixa de 701 × 167) ou não corta nada (a 32A09, branca, ficava com as faixas
  cinza do lado). Por isso o resultado tem de ter o formato da peça: o corte, se bate; senão a foto
  inteira, se bate; senão o meio da foto no formato da peça (em pé, como a Almeida fotografa).
*/
async function soAPeca(original, formato) {
  const alvo = doFormato(formato);
  const bate = (info) => !alvo || Math.abs(esticada(info.width, info.height) / alvo - 1) < 0.1;
  // PNG no meio do caminho (sem perda): a foto só é comprimida uma vez, no webp do fim
  const inteira = await sharp(original)
    .rotate()
    .png({ compressionLevel: 1 })
    .toBuffer({ resolveWithObject: true });
  const cortada = await sharp(inteira.data)
    .trim({ threshold: 18 })
    .png({ compressionLevel: 1 })
    .toBuffer({ resolveWithObject: true });
  const sobrou = (cortada.info.width * cortada.info.height) / (inteira.info.width * inteira.info.height);
  if (sobrou > 0.12 && bate(cortada.info)) return cortada.data;
  if (bate(inteira.info)) return inteira.data;
  const { width: W, height: H } = inteira.info;
  const deitada = W > H * 1.05;
  // o maior retângulo no formato da peça que cabe no meio da foto
  let w = deitada ? W : Math.round(H / alvo);
  let h = deitada ? Math.round(W / alvo) : H;
  if (w > W) [w, h] = [W, Math.round(W * alvo)];
  if (h > H) [w, h] = [Math.round(H * (deitada ? alvo : 1 / alvo)), H];
  return sharp(inteira.data)
    .extract({ left: (W - w) >> 1, top: (H - h) >> 1, width: w, height: h })
    .png({ compressionLevel: 1 })
    .toBuffer();
}

async function cores(original, arquivo, formato) {
  const buffer = arquivo ? await soAPeca(original, formato) : original;
  const img = sharp(buffer);
  if (arquivo) {
    await img
      .clone()
      .resize(320, 320, { fit: "cover" })
      .webp({ quality: 86 })
      .toFile(`${PASTA}/${arquivo}.webp`);
    // a peça inteira, na proporção dela, para o simulador montar o chão com a foto de verdade
    await img
      .clone()
      .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 95, smartSubsample: true })
      .toFile(`${PASTA}/peca/${arquivo}.webp`);
  }
  const { data } = await img
    .clone()
    .resize(48, 48, { fit: "cover" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const px = [];
  for (let i = 0; i < data.length; i += 3) px.push([data[i], data[i + 1], data[i + 2]]);
  const luz = (p) => 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2];
  px.sort((a, b) => luz(a) - luz(b));
  const media = (lista) =>
    lista
      .reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0])
      .map((v) => Math.round(v / lista.length));
  const hex = (c) => `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  // fundo: o meio claro da peça; veio: os 12% que mais se afastam dele (escuros, ou claros se a peça é escura)
  const meio = media(px.slice(Math.floor(px.length * 0.35), Math.floor(px.length * 0.85)));
  const escuros = media(px.slice(0, Math.floor(px.length * 0.12)));
  const claros = media(px.slice(Math.floor(px.length * 0.88)));
  const veio = Math.abs(luz(escuros) - luz(meio)) >= Math.abs(luz(claros) - luz(meio)) ? escuros : claros;
  return { base: hex(meio), detalhe: hex(veio) };
}

/*
  As fotos da peça (não a do ambiente decorado nem a da coleção), da preferida para a última. A Gaudi
  põe as faces da peça em -0-, -1-…, todas do mesmo tamanho: fica a -0-. A Almeida às vezes tem a foto
  antiga (__0__, 700 px) e a nova (900 ou 1024 px): o produto() baixa as duas e fica com a maior.
*/
function fotosDaPeca(html, base) {
  const todas = [
    ...new Set(
      [...html.matchAll(/(?:painel\/dashboard\/)?uploads\/produtos\/[^"'\s)]+\.(?:jpe?g|png|webp)/gi)].map(
        (m) => m[0],
      ),
    ),
  ];
  const pecas = todas.filter((u) => !/ambiente|colecoes|variacao|galeria/i.test(u));
  const preferida = pecas.find((u) => /-0-|foto-produto/.test(u));
  const lista = preferida ? [preferida, ...pecas.filter((u) => u !== preferida)] : pecas;
  if (!lista.length) lista.push(...todas.filter((u) => /galeria/.test(u)).slice(0, 1));
  return lista.map((u) => `${base}/${u.startsWith("painel/") ? u : `painel/dashboard/${u}`}`);
}

/*
  `REFAZER_FOTOS=1 npm run pisos` baixa de novo todas as fotos (sem isso, só as que faltam).
  `SO_FOTOS=c-224,p-279 npm run pisos` refaz só as fotos dessas peças e, no arquivo, só atualiza as
  cores e as marcas tiradas da foto delas (o resto do catálogo fica como está).
*/
const SO = new Set(
  (process.env.SO_FOTOS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
);
const REFAZER = !!process.env.REFAZER_FOTOS || SO.size > 0;

/** O código da peça (o nome dos arquivos dela) pelo endereço: p- (porcelanato) ou c- (cerâmica). */
const arquivoDe = (url, marca) => {
  const partes = url.split("/");
  return marca === "gaudi" ? `p-${partes[5]}` : `c-${partes[6]}`;
};

/** Baixa as fotos e fica com a de mais pixels (no empate, a primeira, que é a preferida). */
async function maiorFoto(urls) {
  let melhor = null;
  let erro = null;
  for (const u of urls) {
    try {
      const b = await baixar(u, 4, true);
      const { width = 0, height = 0 } = await sharp(b).metadata();
      if (!melhor || width * height > melhor.area) melhor = { b, area: width * height };
    } catch (e) {
      erro = e;
    }
  }
  if (!melhor) throw erro ?? new Error("sem foto");
  return melhor.b;
}

// ---------- produto ----------

/*
  A foto do fabricante com a peça instalada (sala, cozinha, área). Na ampliação do site ela aparece ao
  lado da foto da peça; nas peças de cor lisa, em que a foto da peça é um retângulo de uma cor só (as
  Bianco, por exemplo), a ampliação já abre nela.
*/
function fotoDoAmbiente(html, base) {
  const u = (html.match(
    /(?:painel\/dashboard\/)?uploads\/(?:produtos\/)?ambientes\/[^"'\s)]+\.(?:jpe?g|png|webp)/i,
  ) ?? [])[0];
  return u ? `${base}/${u.startsWith("painel/") ? u : `painel/dashboard/${u}`}` : null;
}

/** Grava a foto do ambiente uma vez só, em webp, sem aumentar a foto. */
async function gravarAmbiente(url, arquivo) {
  const destino = `${PASTA}/ambiente/${arquivo}.webp`;
  if (existsSync(destino) && !REFAZER) return true;
  try {
    const b = await baixar(url, 4, true);
    await sharp(b)
      .rotate()
      .resize(1400, 1400, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 88, smartSubsample: true })
      .toFile(destino);
    return true;
  } catch (e) {
    console.warn(`\nsem ambiente: ${arquivo} (${e.message})`);
    return false;
  }
}

/**
  A foto da peça está em pé (mais alta que larga)? Quase todas as retangulares vêm assim dos fabricantes;
  o 3D do site põe a peça no mesmo sentido da foto, igual quando a foto é aberta.
*/
async function fotoEmPe(arquivo) {
  const { width = 0, height = 0 } = await sharp(`${PASTA}/peca/${arquivo}.webp`).metadata();
  return height > width * 1.15;
}

/** A foto da peça é de uma cor só? (quase todos os pixels iguais ao do meio, numa versão de 160 px) */
async function corLisa(arquivo) {
  const { data } = await sharp(`${PASTA}/peca/${arquivo}.webp`)
    .resize(160, 160, { fit: "cover" })
    .removeAlpha()
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const tons = [...data].sort((a, b) => a - b);
  const meio = tons[tons.length >> 1];
  const perto = (d) => tons.filter((v) => Math.abs(v - meio) <= d).length / tons.length;
  // o contorno fininho da foto (as Bianco ficam em 0,967) não conta; veio de mármore conta (fica abaixo de 99,8%)
  return perto(4) > 0.97 || (perto(4) > 0.96 && perto(8) > 0.998);
}

async function produto(url, marca) {
  const html = await baixar(url);
  const ls = linhas(html);
  const base =
    marca === "gaudi" ? "https://www.gaudiporcelanato.com.br" : "https://www.ceramicaalmeida.com.br";
  const titulo = (html.match(/<h1[^>]*>([^<]+)/) ?? [])[1]?.trim();
  const partes = url.split("/");
  let nome;
  let colecao;
  let id;
  if (marca === "gaudi") {
    id = partes[5];
    colecao = partes[6].replace(/^./, (c) => c.toUpperCase());
    nome = titulo || partes[7].replace(".html", "").replace(/-/g, " ");
  } else {
    id = partes[6];
    colecao = campo(ls, "LINHA") || partes[4];
    nome = titulo || partes[5].toUpperCase();
  }
  // "calacata endless pl" → "Calacata Endless PL"
  nome = nome
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((w) =>
      /^(pl|ac|nt|gr|p)$/i.test(w) || /\d/.test(w)
        ? w.toUpperCase()
        : w[0].toUpperCase() + w.slice(1).toLowerCase(),
    )
    .join(" ");
  const acab = campo(ls, "ACABAMENTO");
  // a Almeida põe o tamanho em "DIMENSÕES" (o "Formato" da página dela é a lista de filtros)
  const formato = ((campo(ls, "DIMENS[ÕO]ES") || campo(ls, "FORMATO")).match(
    /\d+[.,]?\d*\s*x\s*\d+[.,]?\d*/i,
  ) ?? [""])[0].replace(/\s*x\s*/i, " × ");
  const local = campo(ls, "LOCAL DE USO\\s*") || campo(ls, "LOCAL DE USO");
  const fotos = fotosDaPeca(html, base);
  const foto = fotos[0] ?? null;
  // o nome do arquivo e o código não levam a marca: p- (porcelanato) ou c- (cerâmica)
  const arquivo = `${marca === "gaudi" ? "p" : "c"}-${id}`;
  let cor = { base: "#cfc8bd", detalhe: "#8d857a" };
  if (foto && existsSync(`${PASTA}/peca/${arquivo}.webp`) && !REFAZER) {
    // peça já baixada: só tira as cores dela de novo
    cor = await cores(readFileSync(`${PASTA}/peca/${arquivo}.webp`), null, formato);
  } else if (foto) {
    try {
      cor = await cores(await maiorFoto(marca === "almeida" ? fotos.slice(0, 3) : [foto]), arquivo, formato);
    } catch (e) {
      console.warn(`\nsem foto: ${nome} (${e.message})`);
    }
  }
  const enderecoAmbiente = fotoDoAmbiente(html, base);
  const temAmbiente = enderecoAmbiente ? await gravarAmbiente(enderecoAmbiente, arquivo) : false;
  const lisa = existsSync(`${PASTA}/peca/${arquivo}.webp`) ? await corLisa(arquivo) : false;
  const emPe = existsSync(`${PASTA}/peca/${arquivo}.webp`) ? await fotoEmPe(arquivo) : false;
  return {
    /** Código fixo do produto (o painel de estoque guarda estes códigos). */
    id: arquivo,
    nome,
    marca: marca === "gaudi" ? "Gaudi" : "Almeida",
    // como a loja divide: porcelanato (Gaudi), revestimento (parede, 32 × 62) e piso (o resto da Almeida)
    tipo: marca === "gaudi" ? "porcelanato" : formato === "32 × 62" ? "revestimento" : "piso",
    material: marca === "gaudi" ? "porcelanato" : "ceramica",
    colecao,
    estilo: estilo(colecao),
    acabamento: acabamento(acab, nome),
    formato,
    local: local.replace(/\s+/g, " "),
    foto: foto ? `pisos/${arquivo}` : null,
    ambiente: temAmbiente ? `pisos/ambiente/${arquivo}` : null,
    lisa,
    ...(emPe ? { emPe: true } : {}),
    lancamento: LANCAMENTOS.has(arquivo),
    ...cor,
  };
}

mkdirSync(`${PASTA}/peca`, { recursive: true });
mkdirSync(`${PASTA}/ambiente`, { recursive: true });
const lista = [
  ...(await linksGaudi()).map((u) => [u, "gaudi"]),
  ...(await linksAlmeida()).map((u) => [u, "almeida"]),
];
if (SO.size) {
  // só as peças pedidas: refaz as fotos e atualiza só elas no arquivo que já existe
  const escolhidas = lista.filter(([u, m]) => SO.has(arquivoDe(u, m)));
  const feitas = [];
  for (const [url, marca] of escolhidas) {
    process.stdout.write(
      `
${feitas.length + 1}/${escolhidas.length} ${arquivoDe(url, marca)}      `,
    );
    feitas.push(await produto(url, marca));
    await espera(120);
  }
  const novas = new Map(feitas.map((p) => [p.id, p]));
  const atual = JSON.parse(readFileSync(SAIDA, "utf8")).map((p) => {
    const n = novas.get(p.id);
    if (!n) return p;
    const { emPe, ...resto } = p;
    return { ...resto, lisa: n.lisa, ...(n.emPe ? { emPe: true } : {}), base: n.base, detalhe: n.detalhe };
  });
  writeFileSync(
    SAIDA,
    `${JSON.stringify(atual)}
`,
  );
  const faltou = [...SO].filter((id) => !novas.has(id));
  console.log(`
fotos refeitas: ${feitas.length}${faltou.length ? ` | não achei: ${faltou.join(", ")}` : ""}`);
  process.exit(0);
}
console.log(`${lista.length} produtos`);
const pisos = [];
for (const [i, [url, marca]] of lista.entries()) {
  process.stdout.write(`\r${i + 1}/${lista.length} ${marca}            `);
  try {
    pisos.push(await produto(url, marca));
  } catch (e) {
    console.warn(`\nfalhou ${url}: ${e.message}`);
  }
  await espera(120);
}
process.stdout.write("\n");
if (pisos.length < 200) throw new Error(`Poucos pisos (${pisos.length}): o site mudou?`);
pisos.sort(
  (a, b) =>
    a.marca.localeCompare(b.marca) ||
    a.colecao.localeCompare(b.colecao) ||
    a.nome.localeCompare(b.nome, "pt-BR"),
);
writeFileSync(
  SAIDA,
  // a marca fica só aqui dentro (para ordenar): o site não mostra nem guarda o nome dela
  `${JSON.stringify(pisos.map(({ marca, ...p }) => p))}
`,
);
// a mesma lista para o painel de estoque (public/admin.html), que não passa pelo build
writeFileSync(
  "public/pisos.json",
  `${JSON.stringify(pisos.map(({ id, nome, tipo, formato, acabamento, foto }) => ({ id, nome, tipo, formato, acabamento, foto })))}
`,
);
const conta = (k) => {
  const m = {};
  for (const p of pisos) m[p[k]] = (m[p[k]] ?? 0) + 1;
  return m;
};
console.log(`${pisos.length} pisos`, conta("marca"), conta("estilo"), conta("acabamento"), conta("tipo"));
