import { CATEGORIAS, type Categoria, type CategoriaId, type Sub } from "@/data/categorias";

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

export type Achado = { sub: Sub; categoria: Categoria };

const indice = CATEGORIAS.flatMap((c) =>
  c.subs.map((s) => ({
    sub: s,
    categoria: c,
    nome: normaliza(s.nome),
    texto: normaliza([s.nome, ...(s.termos ?? [])].join(" ")),
    cat: normaliza([c.nome, c.curto, ...c.sinonimos].join(" ")),
  })),
);

const raiz = (t: string) => (t.length > 4 && t.endsWith("s") ? t.slice(0, -1) : t);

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
  if (!ts.length) return base.map(({ sub, categoria }) => ({ sub, categoria }));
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
    .map(({ x }) => ({ sub: x.sub, categoria: x.categoria }));
}
