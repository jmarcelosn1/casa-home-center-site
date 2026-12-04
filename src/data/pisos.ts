import pisosMarcas from "./pisos-marcas.json";

/*
  Pisos da loja: as mesmas linhas da Gaudi Porcelanato e da Cerâmica Almeida (as duas do Grupo
  Almeida). Os nomes das referências são os dos catálogos das marcas; as cores do simulador são
  aproximadas, desenhadas no navegador (src/components/Ambiente.tsx), sem foto das marcas.
*/
export type EstiloId = "madeira" | "marmore" | "cimento" | "pedra" | "liso";
export type AcabamentoId = "polido" | "brilhante" | "acetinado" | "natural" | "granilhado";
/** Como a loja divide os produtos: porcelanato (Gaudi), piso e revestimento (Almeida). */
export type TipoId = "porcelanato" | "piso" | "revestimento";
export type LocalId = "sala" | "quarto" | "cozinha" | "banheiro" | "externa";
export type MaterialId = "porcelanato" | "ceramica";

export type Referencia = {
  nome: string;
  /** Cor de fundo da peça. */
  base: string;
  /** Cor dos veios, fibras ou grãos. */
  detalhe: string;
  /** Só nos produtos reais (ver PRODUTOS, no fim do arquivo). */
  id?: string;
  tipo?: TipoId;
  material?: MaterialId;
  colecao?: string;
  acabamento?: AcabamentoId;
  formato?: string;
  local?: string;
  foto?: string | null;
};

export type Estilo = {
  id: EstiloId;
  nome: string;
  /** Coleção da Gaudi e linha da Almeida com esse visual. */
  gaudi: string;
  almeida: string;
  frase: string;
  formatos: string[];
  /** Acabamentos da coleção, quando não são todos. */
  acabamentos?: AcabamentoId[];
  refs: Referencia[];
};

export const ESTILOS: Estilo[] = [
  {
    id: "madeira",
    nome: "Madeira",
    gaudi: "Bosco",
    almeida: "Madeira",
    frase: "O aconchego da madeira, sem cupim, sem verniz e sem medo de pano molhado.",
    formatos: ["20 × 120"],
    acabamentos: ["acetinado", "natural", "granilhado"],
    refs: [
      { nome: "Nube Carvalho", base: "#b2875c", detalhe: "#6f4a2b" },
      { nome: "Legend Nut", base: "#7a5538", detalhe: "#3f2818" },
      { nome: "Nube Marfim", base: "#d8c3a2", detalhe: "#a88d68" },
      { nome: "Legend Grey", base: "#a29c93", detalhe: "#6c665f" },
      { nome: "Albar Black", base: "#3d3833", detalhe: "#181513" },
    ],
  },
  {
    id: "marmore",
    nome: "Mármore",
    gaudi: "Palazzo",
    almeida: "Marmorizada",
    frase: "A elegância do mármore clássico, sem mancha e sem polimento de manutenção.",
    formatos: ["81 × 81", "61 × 120", "120 × 120"],
    refs: [
      { nome: "Calacata Light", base: "#f1eee9", detalhe: "#8f877c" },
      { nome: "Calacata Gold", base: "#f3efe7", detalhe: "#b8955a" },
      { nome: "Travertino Bianco", base: "#e5dac8", detalhe: "#b9a687" },
      { nome: "Atlas Grey", base: "#8e8d8a", detalhe: "#dcd9d3" },
      { nome: "Armani Brown", base: "#6a4e3c", detalhe: "#d3bfa5" },
      { nome: "Mythos Black", base: "#1e1e21", detalhe: "#d6d1c8" },
    ],
  },
  {
    id: "cimento",
    nome: "Cimento",
    gaudi: "Citta",
    almeida: "Cimento",
    frase: "O cimento queimado da moda, com a resistência e a limpeza do porcelanato.",
    formatos: ["61 × 61", "81 × 81", "120 × 120"],
    refs: [
      { nome: "London Grey", base: "#8f8f8b", detalhe: "#5f5f5b" },
      { nome: "Broadway Ice", base: "#d8d7d2", detalhe: "#aaa8a1" },
      { nome: "London Beige", base: "#c1b5a3", detalhe: "#8f816c" },
      { nome: "Concreta Brown", base: "#7c6c5c", detalhe: "#4f4337" },
      { nome: "Broadway Dark Grey", base: "#4d4e4f", detalhe: "#2a2b2c" },
    ],
  },
  {
    id: "pedra",
    nome: "Pedra",
    gaudi: "Pietre",
    almeida: "Pedra",
    frase: "Textura de pedra natural, firme no pé: a escolha certa para varanda e área externa.",
    formatos: ["61 × 61", "81 × 81", "120 × 120"],
    refs: [
      { nome: "Kotel Titânio", base: "#6c6a66", detalhe: "#3a3936" },
      { nome: "Vertigo Ice", base: "#e2e0da", detalhe: "#a9a59c" },
      { nome: "Melbourn Beige", base: "#c8b79b", detalhe: "#8b7859" },
      { nome: "Argo Brown", base: "#7a6450", detalhe: "#463729" },
      { nome: "Horizon Negro", base: "#2d2d2f", detalhe: "#77746f" },
    ],
  },
  {
    id: "liso",
    nome: "Branco liso",
    gaudi: "Cristalli",
    almeida: "Clássicos",
    frase: "Limpo e claro: o piso que faz qualquer ambiente parecer maior.",
    formatos: ["60 × 60", "81 × 81", "120 × 120"],
    refs: [
      { nome: "Bianco", base: "#f3f2ee", detalhe: "#dad8d2" },
      { nome: "Crema", base: "#ebe1cd", detalhe: "#d2c4a8" },
      { nome: "Crômio", base: "#cdcecd", detalhe: "#a9aaa9" },
    ],
  },
];

export const ACABAMENTOS: { id: AcabamentoId; nome: string; dica: string }[] = [
  { id: "polido", nome: "Polido", dica: "Brilho de espelho. Lindo em sala e quarto." },
  { id: "brilhante", nome: "Brilhante", dica: "Esmaltado com brilho. Bonito e fácil de limpar." },
  { id: "acetinado", nome: "Acetinado", dica: "Brilho suave, fácil de limpar. Vai bem em toda a casa." },
  { id: "natural", nome: "Natural", dica: "Fosco, sem brilho. Seguro em cozinha e banheiro." },
  {
    id: "granilhado",
    nome: "Granilhado",
    dica: "Áspero e antiderrapante. O certo para área externa e piscina.",
  },
];

/** Onde vai o piso e o acabamento que a loja indica para cada lugar. */
export const LOCAIS: { id: LocalId; nome: string; indicado: AcabamentoId[]; evitar?: AcabamentoId }[] = [
  { id: "sala", nome: "Sala", indicado: ["polido", "acetinado"] },
  { id: "quarto", nome: "Quarto", indicado: ["acetinado", "polido"] },
  { id: "cozinha", nome: "Cozinha", indicado: ["acetinado", "natural"], evitar: "polido" },
  { id: "banheiro", nome: "Banheiro", indicado: ["natural", "acetinado"], evitar: "polido" },
  { id: "externa", nome: "Área externa", indicado: ["granilhado", "natural"], evitar: "polido" },
];

export const MATERIAIS: { id: MaterialId; nome: string; dica: string }[] = [
  {
    id: "porcelanato",
    nome: "Porcelanato",
    dica: "Mais resistente, peças grandes e rejunte fininho.",
  },
  {
    id: "ceramica",
    nome: "Cerâmica",
    dica: "Impressão HD com o mesmo visual e preço mais em conta.",
  },
];

/** Sobra recomendada para recortes e quebras. */
export const SOBRA = 0.1;

/*
  Os produtos de verdade das duas marcas (src/data/pisos-marcas.json, gerado por `npm run pisos`):
  cada estilo passa a listar todas as peças da Gaudi e da Almeida com aquele visual, com a foto, o
  acabamento e o formato de fábrica. As cores do simulador saem da foto de cada peça. Sem o arquivo,
  ficam os tons de exemplo acima.
*/
export type Produto = {
  /** Código fixo (o painel de estoque guarda estes). */
  id: string;
  tipo: TipoId;
  nome: string;
  material: MaterialId;
  colecao: string;
  estilo: EstiloId;
  acabamento: AcabamentoId;
  formato: string;
  local: string;
  /** Miniatura em public/img, sem extensão. */
  foto: string | null;
  /** Foto do fabricante com a peça instalada, em public/img, sem extensão. */
  ambiente: string | null;
  /** A foto da peça é de uma cor só (as Bianco, por exemplo): a ampliação abre direto no ambiente. */
  lisa: boolean;
  /** A foto da peça está em pé (o comum nas retangulares): o 3D mostra a peça em pé, no sentido da foto. */
  emPe?: boolean;
  /** O fabricante marca a peça como lançamento (o selo "Lançamento" no site dele). */
  lancamento: boolean;
  base: string;
  detalhe: string;
};

export const PRODUTOS = pisosMarcas as Produto[];

const area = (f: string) => f.split("×").reduce((a, n) => a * (Number.parseFloat(n) || 0), 1);

for (const e of ESTILOS) {
  const reais = PRODUTOS.filter((p) => p.estilo === e.id);
  if (!reais.length) continue;
  e.refs = reais;
  e.formatos = [...new Set(reais.map((p) => p.formato).filter(Boolean))].sort((a, b) => area(a) - area(b));
  e.acabamentos = [...new Set(reais.map((p) => p.acabamento))];
}

export const TIPOS: { id: TipoId; nome: string; dica: string }[] = [
  {
    id: "porcelanato",
    nome: "Porcelanato",
    dica: "Peças grandes, resistentes e com rejunte fininho.",
  },
  {
    id: "piso",
    nome: "Piso",
    dica: "Piso cerâmico para toda a casa, com ótimo preço.",
  },
  {
    id: "revestimento",
    nome: "Revestimento",
    dica: "Para paredes de cozinha, banheiro e área.",
  },
];

/** Área da peça em cm², para ordenar os tamanhos. */
export const areaPeca = (f: string) => f.split("×").reduce((a, n) => a * (Number.parseFloat(n) || 0), 1);

/** Os tamanhos que existem num tipo, do menor para o maior. */
export const tamanhosDe = (t: TipoId) =>
  [...new Set(PRODUTOS.filter((p) => p.tipo === t).map((p) => p.formato))].sort(
    (a, b) => areaPeca(a) - areaPeca(b),
  );

/** O tamanho com mais peças no tipo: por onde a pessoa começa (81 × 81 no porcelanato, não o 20 × 20). */
export function tamanhoPadrao(t: TipoId) {
  const contagem = new Map<string, number>();
  for (const p of PRODUTOS) if (p.tipo === t) contagem.set(p.formato, (contagem.get(p.formato) ?? 0) + 1);
  return [...contagem.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
}

export const nomeAcabamento = (id: AcabamentoId) => ACABAMENTOS.find((a) => a.id === id)?.nome ?? id;

/** "LB - Baixo Tráfego" vira "Baixo tráfego" (a sigla é da fábrica, não ajuda a escolher). */
export function trafego(p: Produto) {
  const t = p.local.split(" - ")[1]?.trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1).toLowerCase() : "";
}

/** A mesma peça em outros tamanhos (mesma fábrica e nome, sem a sigla do acabamento). */
const raiz = (nome: string) => nome.replace(/\s+(PL|AC|NT|GR|P|EXT|RET)$/i, "").toLowerCase();
export function tamanhosDaPeca(p: Produto) {
  const iguais = PRODUTOS.filter((x) => x.material === p.material && raiz(x.nome) === raiz(p.nome));
  const porTamanho = new Map<string, Produto>();
  for (const x of iguais) {
    const atual = porTamanho.get(x.formato);
    // em cada tamanho, prefere a peça com o mesmo acabamento da escolhida
    if (!atual || (x.acabamento === p.acabamento && atual.acabamento !== p.acabamento))
      porTamanho.set(x.formato, x);
  }
  porTamanho.set(p.formato, p);
  return [...porTamanho.values()].sort((a, b) => areaPeca(a.formato) - areaPeca(b.formato));
}

/** Sem acento nem maiúscula, para a busca achar "calacata" em "Calacatá". */
const simples = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** A peça é branca (ou quase): bem clara e quase sem cor. Ganha o reflexo no site e a palavra "branco" na busca. */
export function ehBranca(p: Produto) {
  const n = Number.parseInt(p.base.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255];
  return Math.min(...c) >= 210 && Math.max(...c) - Math.min(...c) <= 24;
}

const NOME_ESTILO: Record<EstiloId, string> = {
  cimento: "cimento cimenticio cinza concreto",
  liso: "liso lisa",
  madeira: "madeira amadeirado",
  marmore: "marmore marmorizado",
  pedra: "pedra rustico",
};
const NOME_TIPO: Record<TipoId, string> = {
  porcelanato: "porcelanato piso",
  piso: "piso ceramica ceramico",
  revestimento: "revestimento parede",
};

/*
  O texto em que a busca procura cada peça: nome, código, coleção, estilo, tipo, acabamento, material,
  uso, o tamanho escrito de vários jeitos ("60 × 60", "60x60"), "lançamento" e "branco". É o mesmo na
  busca do início e na do catálogo de pisos, para as duas acharem as mesmas peças.
*/
const indexar = (p: Produto) => {
  const [a, b] = p.formato.split("×").map((n) => n.trim());
  const texto = simples(
    [
      p.nome,
      p.id,
      p.colecao,
      NOME_ESTILO[p.estilo] ?? p.estilo,
      NOME_TIPO[p.tipo] ?? p.tipo,
      nomeAcabamento(p.acabamento),
      p.material,
      p.local,
      `${a}x${b} ${b}x${a}`,
      p.lancamento ? "lancamento novidade" : "",
      ehBranca(p) ? "branco branca" : "",
    ].join(" "),
  );
  return { p, texto };
};
const INDICE_PISOS = PRODUTOS.map(indexar);

/**
  Junta ao catálogo as peças que a loja cadastrou pelo painel (src/lib/pecas.ts busca em /api/pecas).
  Elas entram em todas as listas, na busca e no estoque como as outras. Devolve quantas entraram.
*/
export function juntarPecas(extras: unknown[]) {
  const ja = new Set(PRODUTOS.map((p) => p.id));
  let n = 0;
  for (const x of extras) {
    const p = x as Produto;
    if (
      !p ||
      typeof p.id !== "string" ||
      ja.has(p.id) ||
      typeof p.nome !== "string" ||
      !p.formato?.includes("×")
    )
      continue;
    PRODUTOS.push(p);
    INDICE_PISOS.push(indexar(p));
    ja.add(p.id);
    n++;
  }
  return n;
}

const VAZIAS_PISO = new Set([
  "de",
  "da",
  "do",
  "das",
  "dos",
  "para",
  "pra",
  "com",
  "e",
  "o",
  "a",
  "em",
  "um",
  "uma",
  "cm",
]);
// plural simples: "porcelanatos" → "porcelanato", "brancas" → "branca"
const raizPiso = (w: string) => (w.length > 4 && w.endsWith("s") ? w.slice(0, -1) : w);
// outros nomes para a mesma coisa ("azulejo" é revestimento; fora do texto, para "azul" não achar azulejo)
const SINONIMOS: Record<string, string> = {
  azulejo: "revestimento",
  ladrilho: "revestimento",
  lajota: "piso",
};

/**
  Busca em todas as peças (cada palavra tem de bater): por nome, código, coleção, estilo, tipo,
  acabamento, tamanho ("60x60", "60 x 60", "60×60"), "lançamento" e "branco".
*/
export function buscarPisos(termo: string) {
  const palavras = simples(termo)
    .replace(/(\d)\s*[x×]\s*(\d)/g, "$1x$2")
    .trim()
    .split(/\s+/)
    .filter((w) => w && !VAZIAS_PISO.has(w))
    .map(raizPiso)
    .map((w) => SINONIMOS[w] ?? w);
  if (!palavras.length) return [];
  return INDICE_PISOS.filter(({ texto }) => palavras.every((w) => texto.includes(w))).map(({ p }) => p);
}
