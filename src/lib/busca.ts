import { CATEGORIAS, type Categoria, type CategoriaId, type Sub } from "@/data/categorias";
import { acharCor, CORES_DO_ANO, MAIS_PEDIDAS } from "@/data/destaques-cores";
import { horarioTexto, LOJAS } from "@/data/lojas";
import { buscarPisos, PRODUTOS, type Produto } from "@/data/pisos";
import { type Catalogo, type Cor, MARCAS, paraCor } from "./catalogo";
import { TELEFONE } from "./contato";

/*
  A busca procura dentro das categorias: "torneira" acha "Torneiras e misturadores" (Louças e metais),
  "piso" acha "Pisos" e "Porcelanatos". Sem acento, sem diferença de maiúscula e com plural simples.
*/
export const normaliza = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// Palavras que não ajudam a achar nada.
const VAZIAS = new Set([
  "de",
  "da",
  "do",
  "das",
  "dos",
  "para",
  "pra",
  "com",
  "e",
  "a",
  "o",
  "em",
  "um",
  "uma",
]);

/**
 * forte: o termo está no nome do item. Fraco é quando só bateu nas palavras extras ou na categoria
 * ("azul" dentro de "azulejo" puxa a categoria Porcelanatos inteira).
 */
export type Achado = { sub: Sub; categoria: Categoria; forte: boolean };

const indice = CATEGORIAS.flatMap((c) =>
  c.subs.map((s) => ({
    sub: s,
    categoria: c,
    nome: normaliza(s.nome),
    texto: normaliza([s.nome, ...(s.termos ?? [])].join(" ")),
    cat: normaliza([c.nome, c.curto, ...c.sinonimos].join(" ")),
  })),
);

// plural simples: "torneiras" → "torneira", "azuis" → "azul"
const raiz = (t: string) =>
  t.length > 4 && t.endsWith("uis")
    ? `${t.slice(0, -2)}l`
    : t.length > 4 && t.endsWith("s")
      ? t.slice(0, -1)
      : t;

export function termos(q: string) {
  return normaliza(q)
    .split(" ")
    .filter((t) => t.length > 1 && !VAZIAS.has(t))
    .map(raiz);
}

/** Subcategorias que combinam com a busca, dentro da categoria escolhida (se houver). */
export function busca(q: string, dentro: CategoriaId | null): Achado[] {
  const ts = termos(q);
  const base = indice.filter((x) => !dentro || x.categoria.id === dentro);
  if (!ts.length) return base.map(({ sub, categoria }) => ({ sub, categoria, forte: true }));
  return base
    .map((x, i) => {
      let n = 0;
      for (const t of ts) {
        if (x.nome.includes(t)) n += 4;
        else if (x.texto.includes(t)) n += 2;
        else if (x.cat.includes(t)) n += 1;
      }
      return { x, i, n };
    })
    .filter((r) => r.n > 0)
    .sort((a, b) => b.n - a.n || a.i - b.i)
    .map(({ x, n }) => ({ sub: x.sub, categoria: x.categoria, forte: n >= 4 }));
}

/*
  Tudo do site entra na busca do início:
  - os pisos: todas as peças do catálogo (nome, código, coleção, estilo, tipo, acabamento, tamanho,
    "lançamento", "branco"); com "estoque" na busca, só as que a loja tem;
  - as cores Coral e Iquine: pelo nome, pelo código e pela família ("azul" acha os azuis), e as cores do
    ano e as mais pedidas;
  - o resto do site (lojas, horário, endereço, WhatsApp, orçamento, história, Instagram...): atalhos.
  Palavras genéricas ("tinta", "piso") sozinhas mostram também a porta da seção.
*/
const GENERICAS_COR = new Set(["tinta", "cor", "core", "parede", "pintura", "pintar", "acrilica", "latex"]);
const GENERICAS_PISO = new Set(["piso", "porcelanato", "ceramica", "revestimento", "chao"]);
const MARCAS_PISO = new Set(["gaudi", "almeida"]);
const PALAVRAS_ESTOQUE = new Set(["estoque", "pronta", "entrega", "disponivel", "tem"]);

export type Achados<T> = { lista: T[]; total: number; geral: boolean };

export type PisosAchados = Achados<Produto> & {
  /** O texto que vai para o catálogo de pisos no "Ver todas" (sem as palavras de estoque). */
  texto: string;
  soEstoque: boolean;
};

/** As peças: as em estoque primeiro, depois os lançamentos. */
export function buscaPisos(q: string, estoque: Set<string> | null = null, max = 8): PisosAchados {
  const ts = termos(q);
  const soEstoque = ts.some((t) => PALAVRAS_ESTOQUE.has(t));
  const resto = ts.filter((t) => !PALAVRAS_ESTOQUE.has(t) && !MARCAS_PISO.has(t));
  // só "piso", "porcelanato" (ou a marca do fabricante): também mostra a porta do simulador
  const geral = !!ts.length && !soEstoque && resto.every((t) => GENERICAS_PISO.has(t));
  let achados: Produto[] = resto.length ? buscarPisos(resto.join(" ")) : soEstoque ? PRODUTOS : [];
  if (soEstoque) achados = achados.filter((p) => estoque?.has(p.id));
  const ordem = (p: Produto) => (estoque?.has(p.id) ? 0 : 2) + (p.lancamento ? 0 : 1);
  achados = [...achados].sort((a, b) => ordem(a) - ordem(b));
  return { lista: achados.slice(0, max), total: achados.length, geral, texto: resto.join(" "), soEstoque };
}

/** As cores: as que têm a palavra no nome ou no código, depois as da família; cores do ano e mais pedidas. */
export function buscaCores(q: string, catalogo: Catalogo | null, max = 12): Achados<Cor> {
  const ts = termos(q);
  const marca = MARCAS.find((m) => ts.includes(m.id))?.id;
  const querAno = ts.includes("ano");
  const querPedidas = ts.some(
    (t) => t === "pedida" || t === "pedido" || t === "vendida" || t === "procurada",
  );
  const especiais = new Set(["ano", "pedida", "pedido", "vendida", "procurada", "mai", "mais"]);
  const resto = ts.filter(
    (t) => !GENERICAS_COR.has(t) && t !== "coral" && t !== "iquine" && !especiais.has(t),
  );
  const geral =
    !resto.length && !querAno && !querPedidas && (!!marca || ts.some((t) => GENERICAS_COR.has(t)));
  if (!catalogo) return { lista: [], total: 0, geral };
  const achadas: Cor[] = [];
  const ja = new Set<string>();
  const por = (c: Cor | null) => {
    if (!c) return;
    const k = `${c.marca}-${c.nome}-${c.codigo}`;
    if (!ja.has(k)) {
      ja.add(k);
      achadas.push(c);
    }
  };
  if (querAno)
    for (const d of CORES_DO_ANO) if (!marca || d.marca === marca) por(acharCor(catalogo, d.marca, d));
  if (querPedidas)
    for (const m of MARCAS)
      if (!marca || marca === m.id) for (const d of MAIS_PEDIDAS[m.id]) por(acharCor(catalogo, m.id, d));
  if (resto.length) {
    const familia: Cor[] = [];
    for (const m of MARCAS) {
      if (marca && marca !== m.id) continue;
      for (const linha of catalogo[m.id]) {
        const nome = normaliza(linha[0]);
        const fam = raiz(normaliza(linha[3] ?? ""));
        if (resto.every((t) => nome.includes(t) || linha[1]?.startsWith(t))) por(paraCor(m.id, linha));
        else if (resto.length === 1 && fam.startsWith(resto[0])) familia.push(paraCor(m.id, linha));
      }
    }
    for (const c of familia) por(c);
  }
  return { lista: achadas.slice(0, max), total: achadas.length, geral };
}

/** Um atalho para uma parte do site (ou para o WhatsApp), com o que ela tem. */
export type Atalho = { id: string; titulo: string; texto: string; secao: string | null };

const lojaTexto = (id: string) => {
  const l = LOJAS.find((x) => x.id === id);
  if (!l) return "";
  const end = l.endereco ? `${l.endereco}${l.bairro ? `, ${l.bairro}` : ""}` : "";
  return [end, ...horarioTexto(l)].filter(Boolean).join(" · ");
};

const ATALHOS: (Atalho & { termos: string })[] = [
  {
    id: "lojas",
    titulo: "Nossas lojas",
    texto: "Endereço, horário de funcionamento e como chegar nas duas lojas",
    secao: "lojas",
    termos:
      "loja lojas endereco onde fica localizacao mapa como chegar horario aberto aberta abre fecha funcionamento domingo sabado",
  },
  {
    id: "miranda",
    titulo: "Loja de Miranda do Norte",
    texto: lojaTexto("miranda"),
    secao: "lojas",
    termos: "miranda norte loja endereco horario",
  },
  {
    id: "itapecuru",
    titulo: "Loja de Itapecuru-Mirim",
    texto: lojaTexto("itapecuru"),
    secao: "lojas",
    termos: "itapecuru mirim loja endereco horario",
  },
  {
    id: "orcamento",
    titulo: "Pedir orçamento",
    texto: "Mande o que precisa e um vendedor responde pelo WhatsApp",
    secao: "contato",
    termos: "orcamento preco valor quanto custa comprar compra pedido cotacao",
  },
  {
    id: "whatsapp",
    titulo: "Falar no WhatsApp",
    texto: `${TELEFONE} · um vendedor responde`,
    secao: null,
    termos: "whatsapp zap telefone contato fone ligar vendedor atendimento numero",
  },
  {
    id: "historia",
    titulo: "Quem somos",
    texto: "A história da Casa Home Center, de 1996 até as duas lojas",
    secao: "quem-somos",
    termos: "historia quem somos sobre empresa familia fundacao 1996 missao visao valores dono",
  },
  {
    id: "instagram",
    titulo: "Instagram da loja",
    texto: "@acasahomecenter: novidades, ofertas e o dia a dia das lojas",
    secao: "instagram",
    termos: "instagram insta rede social perfil seguir",
  },
  {
    id: "fabrica",
    titulo: "Fábrica de Cores",
    texto: "Mais de 2 mil cores Coral e Iquine, feitas na hora, com a parede para testar",
    secao: "fabrica-de-cores",
    termos: "fabrica cores tintometrica maquina coral iquine provador paleta combinacao",
  },
  {
    id: "simulador",
    titulo: "Simulador de pisos",
    texto: "Veja a peça em 3D e calcule quantos metros e peças precisa",
    secao: "pisos",
    termos: "simulador 3d metragem calcular calculo area metro quadrado m2 quantas pecas",
  },
];
const INDICE_ATALHOS = ATALHOS.map((a) => ({ a, texto: normaliza(`${a.titulo} ${a.termos}`) }));

export function buscaAtalhos(q: string): Atalho[] {
  // "piso" ou "tinta" sozinhos já mostram a porta da seção: não puxam atalho
  // ("peça" também: aparece no nome de muita coisa)
  const ts = termos(q).filter((t) => !GENERICAS_PISO.has(t) && !GENERICAS_COR.has(t) && t !== "peca");
  if (!ts.length) return [];
  return INDICE_ATALHOS.filter(({ texto }) => ts.some((t) => t.length > 2 && texto.includes(t))).map(
    ({ a: { termos: _t, ...a } }) => a,
  );
}
