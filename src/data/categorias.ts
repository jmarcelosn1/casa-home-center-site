/*
  As doze categorias da loja e o que há dentro de cada uma. O site apresenta a marca: nada de preço
  nem de estoque. Cada subcategoria tem um desenho em src/components/Desenhos.tsx, com a mesma chave (id).
*/
export type CategoriaId =
  | "tintas"
  | "porcelanatos"
  | "ferramentas"
  | "eletrico"
  | "hidraulico"
  | "iluminacao"
  | "loucas"
  | "acabamentos"
  | "telhas"
  | "caixas"
  | "impermeabilizantes"
  | "piscina";

export type Sub = {
  id: string;
  nome: string;
  /** Palavras extras para a busca. */
  termos?: string[];
};

export type Categoria = {
  id: CategoriaId;
  nome: string;
  /** Nome curto dos botões. */
  curto: string;
  subs: Sub[];
  /** Palavras que levam à categoria inteira. */
  sinonimos: string[];
};

export const CATEGORIAS: Categoria[] = [
  {
    id: "tintas",
    nome: "Tintas e acessórios",
    curto: "Tintas",
    sinonimos: ["tinta", "pintura", "pintar", "cor", "cores", "parede"],
    subs: [
      {
        id: "tintas",
        nome: "Tintas e esmaltes",
        termos: ["acrilica", "esmalte", "verniz", "lata", "galao"],
      },
      {
        id: "massas",
        nome: "Massas e seladores",
        termos: ["massa corrida", "selador", "gesso", "espatula"],
      },
      {
        id: "rolos",
        nome: "Rolos e pincéis",
        termos: ["rolo", "pincel", "trincha", "thinner", "solvente"],
      },
    ],
  },
  {
    id: "porcelanatos",
    // piso e porcelanato são coisas diferentes (pedido da loja): o nome diz os dois
    nome: "Pisos, porcelanatos e revestimentos",
    curto: "Pisos e porcelanatos",
    sinonimos: ["piso", "porcelanato", "revestimento", "ceramica", "azulejo"],
    subs: [
      {
        id: "porcelanato",
        nome: "Porcelanatos",
        termos: ["marmorizado", "polido", "acetinado", "60x60"],
      },
      {
        id: "pisos",
        nome: "Pisos",
        termos: ["piso", "chao", "madeira", "laminado", "vinilico"],
      },
      {
        id: "revestimentos",
        nome: "Revestimentos de parede",
        termos: ["azulejo", "subway", "parede", "cozinha"],
      },
      {
        id: "rejunte",
        nome: "Argamassa e rejunte",
        termos: ["argamassa", "rejunte", "assentamento", "colher"],
      },
    ],
  },
  {
    id: "ferramentas",
    nome: "Ferramentas",
    curto: "Ferramentas",
    sinonimos: ["ferramenta"],
    subs: [
      {
        id: "eletricas",
        nome: "Ferramentas elétricas",
        termos: ["furadeira", "parafusadeira", "esmerilhadeira", "serra"],
      },
      {
        id: "manuais",
        nome: "Ferramentas manuais",
        termos: ["martelo", "chave", "alicate", "fenda"],
      },
      {
        id: "jardinagem",
        nome: "Jardinagem",
        termos: ["jardim", "tesoura", "poda", "luva", "rocadeira"],
      },
      {
        id: "medicao",
        nome: "Medição",
        termos: ["trena", "nivel", "esquadro", "medir"],
      },
    ],
  },
  {
    id: "eletrico",
    nome: "Material elétrico",
    curto: "Elétrica",
    sinonimos: ["eletrica", "eletrico", "energia", "luz"],
    subs: [
      {
        id: "fios",
        nome: "Fios e cabos",
        termos: ["fio", "cabo", "flexivel"],
      },
      {
        id: "disjuntores",
        nome: "Disjuntores",
        termos: ["disjuntor", "dr", "protecao"],
      },
      {
        id: "tomadas",
        nome: "Tomadas e interruptores",
        termos: ["tomada", "interruptor", "espelho", "plugue"],
      },
      {
        id: "quadros",
        nome: "Quadros de distribuição",
        termos: ["quadro", "caixa", "padrao"],
      },
    ],
  },
  {
    id: "hidraulico",
    nome: "Material hidráulico",
    curto: "Hidráulica",
    sinonimos: ["hidraulica", "hidraulico", "agua", "encanamento"],
    subs: [
      {
        id: "tubos",
        nome: "Tubos e conexões",
        termos: ["cano", "tubo", "pvc", "joelho", "conexao"],
      },
      {
        id: "registros",
        nome: "Registros e válvulas",
        termos: ["registro", "valvula", "boia"],
      },
      {
        id: "mangueiras",
        nome: "Mangueiras",
        termos: ["mangueira", "jardim", "esguicho"],
      },
    ],
  },
  {
    id: "iluminacao",
    nome: "Iluminação",
    curto: "Iluminação",
    sinonimos: ["iluminacao", "luz", "luminaria"],
    subs: [
      {
        id: "pendentes",
        nome: "Pendentes e lustres",
        termos: ["pendente", "lustre", "sala", "bancada"],
      },
      {
        id: "plafons",
        nome: "Plafons",
        termos: ["plafon", "teto", "arandela"],
      },
      {
        id: "lampadas",
        nome: "Lâmpadas de LED",
        termos: ["lampada", "led", "bulbo"],
      },
      {
        id: "trilhos",
        nome: "Spots e trilhos",
        termos: ["spot", "trilho", "embutir"],
      },
    ],
  },
  {
    id: "loucas",
    nome: "Louças e metais",
    curto: "Louças e metais",
    sinonimos: ["banheiro", "cozinha", "louca", "metais"],
    subs: [
      {
        id: "vasos",
        nome: "Vasos sanitários",
        termos: ["vaso", "privada", "bacia", "caixa acoplada"],
      },
      {
        id: "torneiras",
        nome: "Torneiras e misturadores",
        termos: ["torneira", "gourmet", "misturador", "monocomando"],
      },
      {
        id: "cubas",
        nome: "Cubas e pias",
        termos: ["cuba", "pia", "lavatorio"],
      },
      {
        id: "chuveiros",
        nome: "Chuveiros",
        termos: ["chuveiro", "ducha", "banho"],
      },
    ],
  },
  {
    id: "acabamentos",
    nome: "Acabamentos e decoração",
    curto: "Decoração",
    sinonimos: ["decoracao", "acabamento", "casa"],
    subs: [
      {
        id: "gabinetes",
        nome: "Gabinetes",
        termos: ["gabinete", "armario", "banheiro"],
      },
      {
        id: "espelhos",
        nome: "Espelhos",
        termos: ["espelho", "redondo"],
      },
      {
        id: "decoracao",
        nome: "Decoração",
        termos: ["vaso", "quadro", "enfeite", "prateleira"],
      },
    ],
  },
  {
    id: "telhas",
    nome: "Telhas",
    curto: "Telhas",
    sinonimos: ["telhado", "cobertura", "goteira"],
    subs: [
      {
        id: "telhas",
        nome: "Telhas",
        termos: ["telha", "telhado", "fibrocimento", "ceramica", "colonial", "cumeeira", "calha"],
      },
    ],
  },
  {
    id: "caixas",
    nome: "Caixas d’água",
    curto: "Caixas d’água",
    sinonimos: ["caixa dagua", "reservatorio"],
    subs: [
      {
        id: "caixas",
        nome: "Caixas d’água",
        termos: ["caixa dagua", "caixa", "reservatorio", "tanque", "boia", "litros"],
      },
    ],
  },
  {
    id: "impermeabilizantes",
    nome: "Impermeabilizantes",
    curto: "Impermeabilizantes",
    sinonimos: ["impermeabilizacao", "infiltracao", "umidade", "vazamento", "laje"],
    subs: [
      {
        id: "impermeabilizantes",
        nome: "Impermeabilizantes",
        termos: [
          "impermeabilizante",
          "impermeabilizacao",
          "manta",
          "manta liquida",
          "asfaltica",
          "vedacao",
          "vedacit",
          "laje",
          "infiltracao",
          "goteira",
        ],
      },
    ],
  },
  {
    id: "piscina",
    nome: "Produtos para piscina",
    curto: "Piscina",
    sinonimos: ["piscina", "lazer"],
    subs: [
      {
        id: "cloro",
        nome: "Cloro e tratamento da água",
        termos: ["cloro", "algicida", "clarificante", "ph", "barrilha", "tratamento", "agua verde"],
      },
      {
        id: "piscina",
        nome: "Limpeza e acessórios",
        termos: ["peneira", "aspirador", "escova", "boia", "filtro", "lazer"],
      },
    ],
  },
];

export const CATEGORIA = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c])) as Record<
  CategoriaId,
  Categoria
>;
