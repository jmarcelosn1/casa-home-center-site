/*
  A história da A Casa Home Center, com os textos que a loja mandou, inteiros (o cliente pediu para
  não resumir). Cada ano é um ponto da linha do tempo em src/components/Historia.tsx. As fotos saem de
  fontes/historia/ por `npm run historia` (tools/build-historia.mjs), no tamanho em que chegaram.
*/
export type Marco = {
  ano: string;
  titulo: string;
  texto: string;
  /** "polaroide" para as fotos antigas e pequenas; "tela" para as fotos boas. */
  modo: "polaroide" | "tela";
  foto: {
    /** Caminho em public/img, sem extensão. */
    src: string;
    largura: number;
    altura: number;
    alt: string;
    legenda: string;
    /** Onde fica o assunto da foto quando ela é cortada para encher a tela. */
    foco?: string;
  };
  /** Mais fotos ao lado da primeira (o "Hoje" mostra as duas lojas). */
  fotos?: Marco["foto"][];
};

/**
 * A frase da loja no bilhete escrito à mão. ==texto== passa marca-texto, ((texto)) ganha um círculo
 * (src/components/ui/handwritten-response.tsx).
 */
export const FRASE =
  "Mais do que vender produtos, acreditamos que cada ==obra== representa uma ((conquista)), cada reforma simboliza um ==recomeço== e cada cliente carrega um ==sonho== que merece ser realizado.";

export const MARCOS: Marco[] = [
  {
    ano: "1996",
    modo: "polaroide",
    titulo: "O início de tudo",
    texto:
      "Michell Oliveira inicia sua trajetória no comércio com a Casa do Fazendeiro, em Miranda do Norte (MA), uma loja dedicada à venda de produtos veterinários e ao atendimento das necessidades do homem do campo.",
    foto: {
      src: "historia/tela-2000",
      largura: 600,
      altura: 328,
      alt: "Fachada azul da Casa do Fazendeiro, com duas crianças a cavalo na frente da loja",
      legenda: "A Casa do Fazendeiro no ano 2000",
      foco: "30% 50%",
    },
  },
  {
    ano: "2020",
    modo: "polaroide",
    titulo: "Um novo sonho",
    texto:
      "Com o retorno do filho, João Luís Oliveira, engenheiro civil formado em São Luís, e em meio aos desafios da pandemia, pai e filho dão os primeiros passos no mercado de materiais de construção. Ainda dentro da loja veterinária, começam a comercializar produtos voltados à construção civil, dando início a uma nova fase da empresa.",
    foto: {
      src: "historia/tela-2020",
      largura: 446,
      altura: 326,
      alt: "A Casa do Fazendeiro em 2020, com carrinhos de mão, caixas d'água e ferramentas na calçada",
      legenda: "A loja em 2020",
    },
  },
  {
    ano: "2021",
    modo: "polaroide",
    titulo: "Casa do Fazendeiro Construções",
    texto:
      "Com a boa aceitação dos clientes e o crescimento do negócio, surge a Casa do Fazendeiro Construções, consolidando a entrada da família no setor. Um período de muito trabalho, aprendizado e novas oportunidades.",
    foto: {
      src: "historia/tela-2021",
      largura: 444,
      altura: 326,
      alt: "Fachada azul da Casa do Fazendeiro Construções em 2021",
      legenda: "Casa do Fazendeiro Construções, 2021",
    },
  },
  {
    ano: "2022",
    modo: "tela",
    titulo: "Nasce a A Casa Home Center",
    texto:
      "Em outubro, um dos momentos mais importantes da trajetória: a ampliação da estrutura e o nascimento da A Casa Home Center, com uma nova identidade, um espaço mais amplo e uma proposta voltada a oferecer variedade, qualidade e uma experiência de compra cada vez melhor.",
    foto: {
      src: "historia/tela-2022",
      largura: 1178,
      altura: 1569,
      alt: "Fachada grafite e amarela da Casa Home Center em Miranda do Norte",
      legenda: "Miranda do Norte",
      foco: "50% 52%",
    },
  },
  {
    ano: "2024",
    modo: "tela",
    titulo: "Nossa segunda unidade",
    texto:
      "Em outubro, exatamente dois anos depois, a inauguração da segunda unidade, em Itapecuru Mirim (MA), marcando mais um capítulo importante da nossa história.",
    foto: {
      src: "historia/tela-2024",
      largura: 1086,
      altura: 1448,
      alt: "Fachada grafite e amarela da Casa Home Center em Itapecuru-Mirim",
      legenda: "Itapecuru-Mirim",
      foco: "50% 55%",
    },
  },
  {
    ano: "Hoje",
    modo: "tela",
    titulo: "Uma história que continua",
    texto:
      "Com duas lojas, uma ampla variedade de materiais para construção, reforma e decoração, com destaque para pisos, revestimentos, tintas e acabamentos. A essência permanece a mesma: fazer parte das conquistas de quem confia em nós.",
    foto: {
      src: "historia/loja-miranda-1600",
      largura: 1600,
      altura: 1200,
      alt: "Fachada grafite e amarela da Casa Home Center em Miranda do Norte",
      legenda: "Miranda do Norte",
    },
    fotos: [
      {
        src: "historia/loja-itapecuru-960",
        largura: 960,
        altura: 600,
        alt: "Fachada grafite e amarela da Casa Home Center em Itapecuru-Mirim",
        legenda: "Itapecuru-Mirim",
        foco: "30% 50%",
      },
    ],
  },
];

export const MISSAO =
  "Oferecer soluções em materiais de construção e acabamentos, com qualidade, variedade, preços competitivos e atendimento próximo, contribuindo para a realização dos sonhos e projetos dos nossos clientes.";

export const VISAO =
  "Consolidar a A Casa Home Center como referência regional em materiais de construção e acabamentos, crescendo de forma sustentável, inovando e mantendo a confiança e a proximidade que fazem parte da nossa história.";

export const VALORES: { nome: string; texto: string }[] = [
  {
    nome: "Família e tradição",
    texto: "Valorizamos nossas origens e os princípios que construíram nossa trajetória.",
  },
  { nome: "Honestidade e confiança", texto: "Cultivamos relações transparentes e duradouras." },
  { nome: "Compromisso com o cliente", texto: "Buscamos oferecer a melhor experiência em cada atendimento." },
  {
    nome: "Qualidade e economia",
    texto: "Trabalhamos para oferecer produtos de qualidade a preços competitivos.",
  },
  {
    nome: "Empreendedorismo e evolução",
    texto: "Acreditamos no trabalho, na inovação e na busca constante por melhorias.",
  },
  {
    nome: "Respeito às pessoas",
    texto: "Valorizamos nossos colaboradores, clientes, fornecedores e a comunidade.",
  },
];
