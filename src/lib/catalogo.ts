/*
  O catálogo de cores da Coral e da Iquine (src/data/cores-marcas.json, gerado por `npm run cores`).
  Pesa ≈70 kB, então chega depois da página, uma vez só, para o provador e para a busca do início.
  Junto chegam as mudanças que a loja fez no painel (/api/cores): as cores retiradas somem do site
  todo (provador, busca, combinações) e as adicionadas aparecem como as outras.
*/
export type Marca = "coral" | "iquine";
export type Linha = [nome: string, codigo: string, hex: string, familia: string];
export type Catalogo = Record<Marca, Linha[]>;
export type Cor = { marca: Marca; nome: string; codigo: string; hex: string; familia: string };

export const MARCAS: { id: Marca; nome: string }[] = [
  { id: "coral", nome: "Coral" },
  { id: "iquine", nome: "Iquine" },
];

export const nomeMarca = (m: Marca) => (m === "coral" ? "Coral" : "Iquine");

let pedido: Promise<Catalogo> | null = null;

/** O que a loja mudou no painel: cores que faltavam (extras) e cores retiradas ("marca|nome|código"). */
type CoresDaLoja = {
  extras: { marca: Marca; nome: string; codigo: string; hex: string; familia: string }[];
  ocultas: string[];
};

/** As mudanças do painel (netlify/functions/cores.mjs); sem elas, o catálogo fica como veio. */
async function coresDaLoja(): Promise<CoresDaLoja | null> {
  try {
    const r = await fetch("/api/cores", { cache: "no-store" });
    if (!r.ok) return null;
    const d = await r.json();
    return Array.isArray(d?.extras) && Array.isArray(d?.ocultas) ? d : null;
  } catch {
    return null;
  }
}

/** O catálogo sem as cores retiradas e com as adicionadas, em ordem de nome (como o das marcas). */
function juntar(base: Catalogo, loja: CoresDaLoja | null): Catalogo {
  if (!loja || (!loja.extras.length && !loja.ocultas.length)) return base;
  const fora = new Set(loja.ocultas);
  const junto = { ...base };
  for (const { id: m } of MARCAS) {
    const extras: Linha[] = loja.extras
      .filter((x) => x.marca === m && /^#[0-9a-f]{6}$/i.test(x.hex))
      .map((x) => [x.nome, x.codigo ?? "", x.hex, x.familia]);
    junto[m] = [...base[m].filter(([nome, codigo]) => !fora.has(`${m}|${nome}|${codigo}`)), ...extras].sort(
      (a, b) => a[0].localeCompare(b[0], "pt-BR"),
    );
  }
  return junto;
}

export function carregarCores() {
  pedido ??= Promise.all([
    import("@/data/cores-marcas.json").then((m) => m.default as unknown as Catalogo),
    coresDaLoja(),
  ]).then(([base, loja]) => juntar(base, loja));
  return pedido;
}

export const paraCor = (marca: Marca, [nome, codigo, hex, familia]: Linha): Cor => ({
  marca,
  nome,
  codigo,
  hex,
  familia,
});
