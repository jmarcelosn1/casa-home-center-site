import type { Catalogo, Cor, Marca } from "@/lib/catalogo";

/*
  As cores em destaque no provador da Fábrica de Cores (Cores.tsx).

  As marcas não publicam ranking de vendas. O sinal mais firme de "a cor que mais sai" são as cores
  PRONTAS: as que a fábrica já vende misturadas na lata, sem passar pela máquina tintométrica — só
  compensa fabricar pronta a cor que tem muita saída. Fontes (consultadas em novembro de 2026):
  - Coral: as cores prontas da linha Rende Muito, como as grandes lojas vendem cada uma (Telhanorte);
  - Iquine: as cores prontas do Delanil Rende Muito, na página do produto no site da Iquine;
  - cores do ano: Coral "Azul Puro" (2026); Iquine "Majari" (2026), "Caroá" e "Jatobá" (2027).

  Para a loja ajustar (as que mais saem no balcão dela, por exemplo): edite as listas abaixo. O nome é o
  do catálogo; o código desempata quando o catálogo tem duas cores com o mesmo nome.
*/
export type Destaque = { nome: string; codigo?: string };

/** As cores prontas de cada marca, as que mais saem. */
export const MAIS_PEDIDAS: Record<Marca, Destaque[]> = {
  coral: [
    "Branco",
    "Branco Gelo",
    "Palha",
    "Pérola",
    "Marfim",
    "Areia",
    "Camurça",
    "Concreto",
    "Madeira Acinzentada",
    "Cromio",
    "Cinza Alpino",
    "Tubarão Branco",
    "Sino",
    "Amarelo Canário",
    "Vanilla",
    "Cromo Suave",
    "Pêssego",
    "Laranja Imperial",
    "Pote de Argila",
    "Suco de Goiaba",
    "Vermelho Cardinal",
    "Azul Sereno",
    "Azul dos Andes",
    "Azul Profundo",
    "Verde Primavera",
    "Verde Kiwi",
    "Verde Angra",
  ].map((nome) => ({ nome })),
  iquine: [
    { nome: "Branco Gelo", codigo: "003" },
    { nome: "Palha", codigo: "014" },
    { nome: "Pérola", codigo: "019" },
    { nome: "Marfim", codigo: "020" },
    { nome: "Areia", codigo: "015" },
    { nome: "Camurça", codigo: "016" },
    { nome: "Concreto", codigo: "012" },
    { nome: "Rondon", codigo: "301" },
    { nome: "Estuco Envelhecido", codigo: "300" },
    { nome: "Avelós", codigo: "151" },
    { nome: "Verde Limão", codigo: "144" },
    { nome: "Riviera", codigo: "229" },
    { nome: "Caju", codigo: "154" },
    { nome: "Cacoal", codigo: "156" },
    { nome: "Caranguejo", codigo: "152" },
    { nome: "Boi Garantido", codigo: "155" },
    { nome: "Papoula", codigo: "315" },
    { nome: "Arara Azul", codigo: "160" },
    { nome: "Boi Caprichoso", codigo: "159" },
    { nome: "Buriti", codigo: "196" },
  ],
};

/** As cores do ano anunciadas pelas marcas. */
export const CORES_DO_ANO: (Destaque & { marca: Marca; ano: number })[] = [
  { marca: "coral", nome: "Azul Puro", ano: 2026 },
  { marca: "iquine", nome: "Majari", codigo: "1269", ano: 2026 },
  { marca: "iquine", nome: "Caroá", codigo: "1540", ano: 2027 },
  { marca: "iquine", nome: "Jatobá", codigo: "1542", ano: 2027 },
];

/** O que cada cor faz numa combinação: a ordem é a dos quatro espaços de "Sua combinação". */
export const PAPEIS = ["Paredes", "Destaque", "Teto e rodapé", "Detalhes"] as const;

export type PaletaPronta = { nome: string; ideia: string; marca: Marca; cores: Destaque[] };

/**
  Combinações prontas, montadas com as cores que mais saem e as cores do ano. Cada uma tem as quatro
  cores na ordem de PAPEIS: paredes, parede de destaque, teto e rodapé, detalhes (portas, janelas).
*/
export const PALETAS_PRONTAS: PaletaPronta[] = [
  {
    nome: "Neutra que não erra",
    ideia: "Palha nas paredes e camurça numa parede só: aconchego sem cansar.",
    marca: "coral",
    cores: [{ nome: "Palha" }, { nome: "Camurça" }, { nome: "Branco" }, { nome: "Concreto" }],
  },
  {
    nome: "Azul do ano",
    ideia: "O Azul Puro, cor de 2026 da Coral, numa parede de destaque com o resto claro.",
    marca: "coral",
    cores: [{ nome: "Branco" }, { nome: "Azul Puro" }, { nome: "Azul Sereno" }, { nome: "Areia" }],
  },
  {
    nome: "Terra aconchegante",
    ideia: "Pérola com o terracota do Pote de Argila: quente, para sala e varanda.",
    marca: "coral",
    cores: [
      { nome: "Pérola" },
      { nome: "Pote de Argila" },
      { nome: "Branco" },
      { nome: "Madeira Acinzentada" },
    ],
  },
  {
    nome: "Verdes de 2027",
    ideia: "Caroá e Jatobá, as cores de 2027 da Iquine, com fundo claro.",
    marca: "iquine",
    cores: [
      { nome: "Pérola", codigo: "019" },
      { nome: "Jatobá", codigo: "1542" },
      { nome: "Branco Gelo", codigo: "003" },
      { nome: "Caroá", codigo: "1540" },
    ],
  },
  {
    nome: "Azul Majari",
    ideia: "O azul profundo de 2026 da Iquine com areia: elegante para quarto e escritório.",
    marca: "iquine",
    cores: [
      { nome: "Branco Gelo", codigo: "003" },
      { nome: "Majari", codigo: "1269" },
      { nome: "Areia", codigo: "015" },
      { nome: "Rondon", codigo: "301" },
    ],
  },
  {
    nome: "Fachada clássica",
    ideia: "Areia nas paredes, buriti nos detalhes: a fachada que não suja fácil.",
    marca: "iquine",
    cores: [
      { nome: "Areia", codigo: "015" },
      { nome: "Buriti", codigo: "196" },
      { nome: "Branco Gelo", codigo: "003" },
      { nome: "Concreto", codigo: "012" },
    ],
  },
];

const sem = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/** A cor do catálogo de um destaque (o mesmo nome; o código, quando dado, desempata). */
export function acharCor(catalogo: Catalogo, marca: Marca, d: Destaque): Cor | null {
  const alvo = sem(d.nome);
  const linha =
    catalogo[marca].find((l) => sem(l[0]) === alvo && (!d.codigo || l[1] === d.codigo)) ??
    catalogo[marca].find((l) => sem(l[0]) === alvo);
  return linha ? { marca, nome: linha[0], codigo: linha[1], hex: linha[2], familia: linha[3] } : null;
}

export type Selo = { tipo: "ano"; ano: number } | { tipo: "pedida" };

/** O selo de uma cor do catálogo, se ela for cor do ano ou uma das que mais saem. */
export function seloDaCor(c: Cor): Selo | null {
  const bate = (d: Destaque) => sem(d.nome) === sem(c.nome) && (!d.codigo || d.codigo === c.codigo);
  const ano = CORES_DO_ANO.find((d) => d.marca === c.marca && bate(d));
  if (ano) return { tipo: "ano", ano: ano.ano };
  return MAIS_PEDIDAS[c.marca].some(bate) ? { tipo: "pedida" } : null;
}
