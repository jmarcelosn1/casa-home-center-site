// Baixa as paletas da Coral e da Iquine (as duas máquinas tintométricas da loja) e grava
// src/data/cores-marcas.json, que o provador da Fábrica de Cores usa. Rode de novo quando as
// marcas lançarem cores: npm run cores
//
// Cada cor vira [nome, código, hex, família]. A Coral não mostra código no site, então vai vazio.
// A família sai do próprio tom (matiz, saturação e luz), igual para as duas marcas.
import { writeFileSync } from "node:fs";

const SAIDA = "src/data/cores-marcas.json";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36";

export const FAMILIAS = [
  "brancos",
  "cinzas",
  "beges",
  "amarelos",
  "laranjas",
  "vermelhos",
  "violetas",
  "azuis",
  "verdes",
];

// a conexão às vezes cai no meio de centenas de buscas: tenta de novo, esperando um pouco mais a cada vez
async function texto(url, tentativas = 5) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { headers: { "user-agent": UA } });
      if (!r.ok) throw new Error(`${url} respondeu ${r.status}`);
      return await r.text();
    } catch (erro) {
      if (i >= tentativas) throw erro;
      await new Promise((r) => setTimeout(r, 1500 * i));
    }
  }
}

function familia(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const croma = max - min;
  const luz = (max + min) / 2;
  let h = 0;
  if (croma) {
    if (max === r) h = ((g - b) / croma) % 6;
    else if (max === g) h = (b - r) / croma + 2;
    else h = (r - g) / croma + 4;
    h = (h * 60 + 360) % 360;
  }
  if (luz > 0.88 && croma < 0.1) return "brancos";
  if (croma < 0.06) return "cinzas";
  if (h >= 15 && h < 65 && croma < 0.22) return "beges";
  if (h < 12 || h >= 330) return "vermelhos";
  if (h < 42) return croma < 0.3 && luz < 0.45 ? "beges" : "laranjas";
  if (h < 68) return "amarelos";
  if (h < 165) return "verdes";
  if (h < 245) return "azuis";
  if (h < 320) return "violetas";
  return "vermelhos";
}

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

const entidades = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

/*
  Coral: a página de paletas mostra só a parede de cores (≈380). O catálogo inteiro aparece na busca
  do site (/pt/pesquisar?search=...), que devolve até 1.000 cores por busca e acha pedaço de nome e
  família ("zu" traz os azuis). Então o script busca cada letra; onde bate no limite, busca as
  combinações de duas e depois de três letras; e junta tudo, sem repetir nome + cor.
*/
const LETRAS = [..."abcdefghijklmnopqrstuvwxyz"];
const EXTRAS = [..."áâãéêíóôõúç", "azul", "verde", "vermelho", "amarelo", "laranja", "rosa", "roxo", "lilás"];
const EXTRAS_2 = ["violeta", "cinza", "branco", "preto", "marrom", "bege", "neutro", "terra", "creme"];

async function coralBusca(termo) {
  const html = await texto(`https://www.coral.com.br/pt/pesquisar?search=${encodeURIComponent(termo)}`);
  return [
    ...html.matchAll(
      /data-component="m7-color-card" data-ccid="\d+" data-label="([^"]+)" data-hex="(#[0-9A-Fa-f]{6})"/g,
    ),
  ].map(([, nome, hex]) => [entidades(nome).replace(/\*$/, "").trim(), hex.toUpperCase()]);
}

async function coral() {
  const vistas = new Map();
  const guarda = (nome, hex) => {
    const chave = `${nome.toLowerCase()}|${hex}`;
    if (!vistas.has(chave)) vistas.set(chave, [nome, "", hex, familia(hex)]);
  };
  const parede = await texto("https://www.coral.com.br/pt/paletas-de-cor");
  for (const m of parede.matchAll(/"hex":"(#[0-9A-Fa-f]{6})","ccid":"\d+","title":"([^"]+)"/g))
    guarda(entidades(m[2]).replace(/\*$/, "").trim(), m[1].toUpperCase());

  const fila = [...LETRAS, ...EXTRAS, ...EXTRAS_2];
  const feitas = new Set();
  while (fila.length) {
    const termo = fila.shift();
    if (feitas.has(termo)) continue;
    feitas.add(termo);
    const achadas = await coralBusca(termo);
    for (const [nome, hex] of achadas) guarda(nome, hex);
    if (achadas.length >= 1000 && termo.length < 3 && /^[a-z]+$/.test(termo))
      fila.push(...LETRAS.map((l) => termo + l));
    process.stdout.write(`\rCoral: ${vistas.size} cores (${feitas.size} buscas, "${termo}")      `);
    await espera(250);
  }
  process.stdout.write("\n");
  return [...vistas.values()].sort((a, b) => a[0].localeCompare(b[0], "pt-BR"));
}

async function iquine() {
  // "todas" primeiro (a lista completa do guia); as famílias depois, para pegar qualquer sobra
  const grupos = [
    "todas",
    "off-whites",
    "vermelhos",
    "laranjas",
    "amarelos",
    "verdes",
    "azuis",
    "violetas",
    "neutros",
  ];
  const vistas = new Map();
  for (const grupo of grupos) {
    for (let pagina = 1; pagina <= 400; pagina++) {
      const html = await texto(`https://www.iquine.com.br/guia-de-escolhas-de-cores/${grupo}?page=${pagina}`);
      const cores = [
        ...html.matchAll(
          /c-guiaInterna__cor[^"]*" style="background-color: (#[0-9A-Fa-f]{6})">\s*<span class="name">([^<]+)<\/span>\s*<span class="num">([^<]*)<\/span>/g,
        ),
      ];
      let novas = 0;
      for (const [, hex, nomeBruto, codigo] of cores) {
        const nome = nomeBruto.replace(/\s*\(Cor Pronta\)/i, "").trim();
        const chave = `${nome}|${codigo}`;
        if (vistas.has(chave)) continue;
        vistas.set(chave, [nome, codigo.trim(), hex.toUpperCase(), familia(hex.toUpperCase())]);
        novas++;
      }
      if (!novas) break;
      await new Promise((r) => setTimeout(r, 120));
    }
  }
  return [...vistas.values()].sort((a, b) => a[0].localeCompare(b[0], "pt-BR"));
}

const dados = { familias: FAMILIAS, coral: await coral(), iquine: await iquine() };
if (dados.coral.length < 100 || dados.iquine.length < 300) {
  throw new Error(`Poucas cores (Coral ${dados.coral.length}, Iquine ${dados.iquine.length}): o site mudou?`);
}
writeFileSync(SAIDA, `${JSON.stringify(dados)}\n`);
// a mesma lista para o painel (public/admin.html), que não passa pelo build: lá a loja retira e adiciona cores
writeFileSync("public/cores.json", `${JSON.stringify(dados)}\n`);

const conta = (lista) => Object.fromEntries(FAMILIAS.map((f) => [f, lista.filter((c) => c[3] === f).length]));
console.log(`Coral: ${dados.coral.length} cores`, conta(dados.coral));
console.log(`Iquine: ${dados.iquine.length} cores`, conta(dados.iquine));
console.log(`Gravado em ${SAIDA}`);
