import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  acharCor,
  CORES_DO_ANO,
  PALETAS_PRONTAS,
  PAPEIS,
  type Selo,
  seloDaCor,
} from "@/data/destaques-cores";
import {
  type Catalogo,
  type Cor,
  carregarCores,
  MARCAS,
  type Marca,
  nomeMarca,
  paraCor,
} from "@/lib/catalogo";
import { abrirWhatsApp, MENSAGEM } from "@/lib/contato";
import { useAviso } from "@/lib/eventos";
import { rastrear } from "@/lib/rastreio";
import { cn } from "@/lib/utils";
import { CorPelaFoto } from "./CorPelaFoto";
import { Faixa } from "./Faixa";
import { IconeFixar, IconeWhatsApp } from "./Icones";
import { Parede } from "./Parede";
import { Voltar } from "./Voltar";

/*
  Fábrica de Cores em destaque: o número, a foto das máquinas, e o provador. A loja tem as máquinas da Coral e da Iquine, então o provador mostra as
  cores dos catálogos das duas marcas, com nome e código (src/data/cores-marcas.json, gerado por
  `npm run cores`). A pessoa não inventa cor: escolhe uma do catálogo, vê a tinta escorrendo numa
  parede lisa (Parede.tsx), junta até quatro numa paleta e manda para a loja. A cor exata ela confere
  no leque, na loja. A busca do início também abre uma cor aqui.
*/

const FAMILIAS = [
  { id: "brancos", nome: "Brancos", amostra: "#f4f0e6" },
  { id: "cinzas", nome: "Cinzas", amostra: "#9c9d9a" },
  { id: "beges", nome: "Beges", amostra: "#c9a983" },
  { id: "amarelos", nome: "Amarelos", amostra: "#f5c84a" },
  { id: "laranjas", nome: "Laranjas", amostra: "#e8854a" },
  { id: "vermelhos", nome: "Rosas e vermelhos", amostra: "#cf5d6b" },
  { id: "violetas", nome: "Lilases", amostra: "#9b86b8" },
  { id: "azuis", nome: "Azuis", amostra: "#4f86b5" },
  { id: "verdes", nome: "Verdes", amostra: "#5f9a66" },
];

const INICIAL: Cor = {
  marca: "coral",
  nome: "Praia da Canoa",
  codigo: "",
  hex: "#E68D5A",
  familia: "laranjas",
};
const POR_VEZ = 24;
const MAX_PALETA = 4;

const rotulo = (c: Cor) => `${nomeMarca(c.marca)} "${c.nome}"${c.codigo ? ` ${c.codigo}` : ""}`;
const mesma = (a: Cor, b: Cor) => a.marca === b.marca && a.hex === b.hex && a.nome === b.nome;
const sem = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/** Luz da cor, para ordenar cada família do mais claro ao mais escuro. */
function luz(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function Cores() {
  const id = useId();
  const [catalogo, setCatalogo] = useState<Catalogo | null>(null);
  const [marca, setMarca] = useState<Marca>("coral");
  const [familia, setFamilia] = useState("laranjas");
  const [busca, setBusca] = useState("");
  const [limite, setLimite] = useState(POR_VEZ);
  // a parede (vitrine) e o catálogo, para o botão "Voltar ao início" e para os atalhos de catálogo
  const paredeRef = useRef<HTMLDivElement>(null);
  const catalogoRef = useRef<HTMLDivElement>(null);
  const [cor, setCor] = useState<Cor>(INICIAL);
  // "Fixar parede": a parede (onde o pintor troca a cor) e o nome da cor ficam presos no topo ao descer
  // pelas cores, para ver a troca na hora. Começa solta (sem barra presa); o botão amarelo "Fixar a parede"
  // prende, e aparece também logo acima das cores, onde a pessoa está olhando.
  const [fixa, setFixa] = useState(false);
  const [paleta, setPaleta] = useState<Cor[]>([]);

  // o catálogo (≈70 kB) chega depois da página, em um arquivo à parte
  useEffect(() => {
    carregarCores().then(setCatalogo, () => {});
  }, []);

  // uma cor tocada na busca do início abre aqui, já na parede
  useAviso("casa:cor", (c) => {
    setCor(c);
    setMarca(c.marca);
    setFamilia(c.familia);
    setBusca("");
    setLimite(POR_VEZ);
  });

  const lista = useMemo<Cor[]>(() => {
    if (!catalogo) return [];
    const termo = sem(busca);
    if (termo.length >= 2) {
      return MARCAS.flatMap(({ id: m }) =>
        catalogo[m]
          .filter(([nome, codigo]) => sem(nome).includes(termo) || codigo.startsWith(termo))
          .map((l) => paraCor(m, l)),
      );
    }
    // em cada família, as cores do ano e as que mais saem (as prontas de fábrica) vêm primeiro
    const peso = (s: Selo | null) => (s ? (s.tipo === "ano" ? 2 : 1) : 0);
    return catalogo[marca]
      .filter((l) => l[3] === familia)
      .map((l) => {
        const c = paraCor(marca, l);
        return { c, p: peso(seloDaCor(c)) };
      })
      .sort((a, b) => b.p - a.p || luz(b.c.hex) - luz(a.c.hex))
      .map(({ c }) => c);
  }, [catalogo, marca, familia, busca]);

  /** As combinações prontas com as cores do catálogo (as que não acharem a cor ficam de fora). */
  const prontas = useMemo(
    () =>
      catalogo
        ? PALETAS_PRONTAS.map((p) => ({
            ...p,
            cores: p.cores.map((d) => acharCor(catalogo, p.marca, d)).filter((c): c is Cor => c !== null),
          })).filter((p) => p.cores.length >= 2)
        : [],
    [catalogo],
  );

  /** As cores do ano das duas marcas, em destaque no alto do catálogo. */
  const doAno = useMemo(
    () =>
      catalogo
        ? CORES_DO_ANO.flatMap((d) => {
            const c = acharCor(catalogo, d.marca, d);
            return c ? [{ ...c, ano: d.ano }] : [];
          })
        : [],
    [catalogo],
  );

  const total = catalogo ? catalogo.coral.length + catalogo.iquine.length : 0;
  const naPaleta = paleta.some((c) => mesma(c, cor));
  // na busca aparecem as duas marcas juntas, então cada plaquinha diz de qual é
  const buscando = sem(busca).length >= 2;

  const escolher = (c: Cor) => {
    setCor(c);
    rastrear("escolher_cor", { marca: c.marca, cor: c.nome });
  };

  /** Uma combinação pronta vira a combinação da pessoa; a parede mostra a cor das paredes. */
  const usarPaleta = (p: { nome: string; marca: Marca; cores: Cor[] }) => {
    setPaleta(p.cores.slice(0, MAX_PALETA));
    setCor(p.cores[0]);
    setMarca(p.marca);
    setFamilia(p.cores[0].familia);
    setBusca("");
    setLimite(POR_VEZ);
    rastrear("usar_paleta", { paleta: p.nome });
  };

  const guardar = () => {
    setPaleta((p) =>
      naPaleta ? p.filter((c) => !mesma(c, cor)) : p.length < MAX_PALETA ? [...p, cor] : [...p.slice(1), cor],
    );
  };

  const pedir = () => {
    if (paleta.length > 1) abrirWhatsApp(MENSAGEM.paleta(paleta.map(rotulo)), "fabrica_cores_paleta");
    else abrirWhatsApp(MENSAGEM.cor(rotulo(paleta[0] ?? cor)), "fabrica_cores");
  };

  return (
    <section
      id="fabrica-de-cores"
      aria-labelledby="cores-titulo"
      className="overflow-x-clip bg-carvao text-giz"
    >
      <div className="contorno py-16 sm:py-24">
        <div className="largura">
          {/* o número em destaque, com pouca informação */}
          <div className="revela">
            <h2 id="cores-titulo">
              <span className="titulo block text-[clamp(2rem,5vw,3.4rem)]">Fábrica de Cores</span>
              {/* o RGB correndo por dentro das letras, com o brilho das mesmas cores em volta (.numero-rgb) */}
              <span className="titulo numero-rgb mt-2 block text-[clamp(5.5rem,19vw,11.5rem)] leading-[0.82]">
                +2.000
              </span>
              <span className="titulo mt-3 block text-[clamp(2rem,5vw,3.4rem)]">cores feitas na hora</span>
            </h2>
          </div>

          {/*
            a foto das máquinas Coral e Iquine da loja, sem texto: no celular num cartão arredondado (como
            antes); no computador ela ocupa a tela de ponta a ponta, só para mostrar o equipamento
          */}
          <figure className="revela mt-10 overflow-hidden rounded-3xl shadow-[0_40px_80px_-40px_rgb(0_0_0/0.9)] lg:mx-[calc(50%-50vw)] lg:mt-14 lg:rounded-none lg:shadow-none">
            <img
              src="/img/fabrica-cores-960.webp"
              srcSet="/img/fabrica-cores-960.webp 960w, /img/fabrica-cores-1600.webp 1600w"
              sizes="100vw"
              width={960}
              height={540}
              loading="lazy"
              decoding="async"
              alt="Máquinas tintométricas Coral e Iquine da loja, diante de uma parede com faixas coloridas"
              className="aspect-[16/10] w-full object-cover lg:aspect-auto lg:h-[min(82vh,48rem)]"
            />
          </figure>

          {/* Achar a cor pela foto, simples: o botão de vidro com a luz contornando (src/components/CorPelaFoto.tsx) */}
          <div className="revela mt-10 flex flex-col items-center gap-3 text-center lg:mt-14">
            <h3 className="titulo text-[clamp(1.5rem,4vw,2.1rem)] leading-tight">Tem a foto de uma cor?</h3>
            <CorPelaFoto
              catalogo={catalogo}
              className="botao-vidro mt-2"
              emoji
              onEscolher={(c) => {
                setMarca(c.marca);
                setFamilia(c.familia);
                escolher(c);
                paredeRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            />
            <p className="inline-flex items-center gap-2 rounded-full bg-amarelo/12 px-4 py-2 text-sm font-semibold text-amarelo ring-1 ring-amarelo/40">
              <span aria-hidden="true">💡</span>
              Dica: use luz do dia, sem flash nem filtro.
            </p>
          </div>

          {/* provador de cor */}
          {/*
            A parede fica no lugar dela (nada gruda na tela, no celular e no computador); quando a
            pessoa desce pelas cores, o botão "Voltar ao início" (Voltar.tsx) traz de volta. No celular a
            coluna da esquerda se desfaz (max-lg:contents) e a lista de cores vem logo abaixo da parede
            (order).
          */}
          <div className="revela mt-6 grid grid-cols-1 overflow-clip rounded-3xl bg-grafite lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <div
              className={cn(
                "max-lg:contents lg:flex lg:flex-col lg:self-start",
                fixa && "lg:sticky lg:top-(--header-h)",
              )}
            >
              {/*
                a parede e o nome da cor. Com "Fixar parede" ligado, só essa parte fica presa no topo da
                tela (e a parede fica mais baixa) enquanto a pessoa desce pelas cores: toca e já vê
              */}
              <div
                ref={paredeRef}
                className={cn(
                  "order-1 scroll-mt-(--header-h) bg-grafite",
                  fixa &&
                    "sticky top-(--header-h) z-20 shadow-[0_14px_24px_-18px_rgb(0_0_0/0.9)] lg:static lg:shadow-none",
                )}
              >
                <Parede
                  hex={cor.hex}
                  rotulo={`Parede pintada de ${nomeMarca(cor.marca)} ${cor.nome}`}
                  baixa={fixa}
                />
                {/*
                  no celular: a cor escolhida em cima (com o nome inteiro) e, embaixo, os dois botões
                  dividindo a largura: guardar na paleta e fixar a parede
                */}
                <div className="border-b border-giz/10 px-4 py-2.5 lg:hidden">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="size-9 flex-none rounded-lg ring-1 ring-giz/25"
                      style={{ background: cor.hex }}
                    />
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block truncate text-sm font-bold">{cor.nome}</span>
                      <span className="block truncate text-[0.6875rem] text-giz/60">
                        {nomeMarca(cor.marca)}
                        {cor.codigo ? ` · cód. ${cor.codigo}` : ""}
                      </span>
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <BotaoPaleta naPaleta={naPaleta} onClick={guardar} />
                    <BotaoFixar fixa={fixa} onClick={() => setFixa((f) => !f)} />
                  </div>
                </div>
              </div>

              {/* a cor escolhida e a paleta (no celular, depois da lista de cores) */}
              <div className="order-3 flex flex-col gap-5 p-5 max-lg:border-t max-lg:border-giz/10 sm:p-7">
                <div className="flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className="size-14 flex-none rounded-2xl ring-2 ring-giz/25"
                    style={{ background: cor.hex }}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold tracking-[0.12em] text-amarelo uppercase">
                      {nomeMarca(cor.marca)}
                      {cor.codigo ? ` · código ${cor.codigo}` : ""}
                    </p>
                    <p className="titulo truncate text-[clamp(1.6rem,3.4vw,2.1rem)]" aria-live="polite">
                      {cor.nome}
                    </p>
                  </div>
                  {/* no computador, o "Fixar parede" fica ao lado da cor escolhida */}
                  <div className="ml-auto hidden flex-none lg:block">
                    <BotaoFixar fixa={fixa} onClick={() => setFixa((f) => !f)} />
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold tracking-[0.12em] text-giz/60 uppercase">
                    Sua paleta · até {MAX_PALETA} cores
                  </p>
                  <p className="mt-1 text-[0.8125rem] leading-snug text-giz/65">
                    Junte as cores que vão no mesmo ambiente: escolha uma cor e toque em “+ Paleta”. Cada
                    espaço diz onde ela entra.
                  </p>
                  <ul className="mt-2 grid grid-cols-4 gap-2">
                    {Array.from({ length: MAX_PALETA }, (_, i) => {
                      const c = paleta[i];
                      return (
                        <li key={c ? `${c.marca}-${c.hex}-${c.nome}` : `vazio-${i}`}>
                          {c ? (
                            <button
                              type="button"
                              onClick={() => setCor(c)}
                              aria-label={`Ver ${rotulo(c)} na parede`}
                              className={cn(
                                "flex h-16 w-full items-end rounded-xl p-1.5 text-left ring-1 ring-giz/15",
                                mesma(c, cor) && "ring-3 ring-amarelo",
                              )}
                              style={{ background: c.hex }}
                            >
                              <span className="max-w-full truncate rounded-md bg-carvao/75 px-1.5 py-0.5 text-[0.6875rem] font-semibold">
                                {c.nome}
                              </span>
                            </button>
                          ) : (
                            <span className="grid h-16 place-items-center rounded-xl border border-dashed border-giz/20 text-xl text-giz/30">
                              +
                            </span>
                          )}
                          <span className="mt-1 block truncate text-center text-[0.625rem] font-semibold tracking-wide text-giz/55 uppercase">
                            {PAPEIS[i]}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <button type="button" onClick={guardar} className="botao botao-vazado">
                    {naPaleta ? "Tirar da paleta" : "+ Guardar na paleta"}
                  </button>
                  <button type="button" onClick={pedir} className="botao botao-amarelo">
                    <IconeWhatsApp tamanho={20} />
                    {paleta.length > 1 ? `Pedir as ${paleta.length} cores` : "Quero essa cor"}
                  </button>
                </div>

                {/* combinações prontas com as cores que mais saem e as cores do ano */}
                {prontas.length ? (
                  <div>
                    <p className="text-xs font-bold tracking-[0.12em] text-giz/60 uppercase">
                      Combinações prontas
                    </p>
                    <p className="mt-1 text-[0.8125rem] leading-snug text-giz/65">
                      Toque numa combinação para usar as cores dela na sua paleta e na parede.
                    </p>
                    <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                      {prontas.map((p) => {
                        // em uso: a paleta da pessoa é exatamente esta combinação
                        const emUso =
                          paleta.length === Math.min(p.cores.length, MAX_PALETA) &&
                          paleta.every((c, k) => mesma(c, p.cores[k]));
                        return (
                          <li key={p.nome}>
                            <button
                              type="button"
                              onClick={() => usarPaleta(p)}
                              aria-pressed={emUso}
                              className="group flex w-full items-center gap-3 rounded-xl bg-carvao/70 p-2 text-left ring-1 ring-giz/15 transition-[box-shadow,transform] hover:-translate-y-0.5 hover:ring-giz/45 active:scale-[0.98] aria-pressed:ring-2 aria-pressed:ring-amarelo"
                            >
                              <span
                                aria-hidden="true"
                                className="flex h-12 w-16 flex-none overflow-hidden rounded-lg ring-1 ring-giz/15"
                              >
                                {p.cores.map((c) => (
                                  <span
                                    key={`${c.nome}-${c.hex}`}
                                    className="flex-1"
                                    style={{ background: c.hex }}
                                  />
                                ))}
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-bold">
                                  {p.nome}
                                  <span className="ml-1.5 text-[0.6875rem] font-semibold text-giz/50">
                                    {nomeMarca(p.marca)}
                                  </span>
                                </span>
                                <span className="line-clamp-2 block text-[0.6875rem] leading-snug text-giz/60">
                                  {p.ideia}
                                </span>
                              </span>
                              {/* o "botão" à direita: deixa claro que dá para escolher */}
                              <span
                                className={cn(
                                  "ml-auto flex-none rounded-full px-2.5 py-1 text-[0.6875rem] font-bold whitespace-nowrap",
                                  emUso
                                    ? "bg-amarelo text-carvao"
                                    : "bg-giz/10 text-giz ring-1 ring-giz/25 group-hover:bg-giz group-hover:text-carvao",
                                )}
                              >
                                {emUso ? "✓ Em uso" : "Usar"}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>

            {/* o catálogo */}
            <div
              ref={catalogoRef}
              className="order-2 flex flex-col gap-4 p-5 sm:p-7 lg:border-l lg:border-giz/10"
            >
              {/* as cores do ano das marcas, primeiro de tudo: um toque e a parede ganha a cor */}
              {doAno.length ? (
                <div>
                  <p className="text-xs font-bold tracking-[0.12em] text-amarelo uppercase">
                    ★ Cores do ano · as apostas da Coral e da Iquine
                  </p>
                  <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {doAno.map((c) => (
                      <li key={`${c.marca}-${c.nome}`}>
                        <button
                          type="button"
                          onClick={() => {
                            escolher(c);
                            setMarca(c.marca);
                            setFamilia(c.familia);
                            setBusca("");
                            setLimite(POR_VEZ);
                          }}
                          aria-pressed={mesma(c, cor)}
                          aria-label={`${rotulo(c)}, cor do ano ${c.ano}`}
                          className={cn(
                            "flex w-full flex-col overflow-hidden rounded-xl bg-carvao text-left ring-1 ring-amarelo/40 transition-[transform,box-shadow] hover:-translate-y-0.5 hover:ring-amarelo",
                            mesma(c, cor) && "ring-3 ring-amarelo",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className="relative block h-16 w-full"
                            style={{ background: c.hex }}
                          >
                            <span className="absolute top-1.5 left-1.5 rounded-full bg-amarelo px-1.5 py-0.5 text-[0.625rem] leading-none font-bold text-carvao">
                              {c.ano}
                            </span>
                          </span>
                          <span className="px-2 pt-1.5 pb-2 leading-tight">
                            <span className="block truncate text-[0.8125rem] font-bold">{c.nome}</span>
                            <span className="block text-[0.6875rem] text-giz/60">{nomeMarca(c.marca)}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <div
                role="radiogroup"
                aria-label="Marca"
                className="grid grid-cols-2 gap-1 rounded-full bg-carvao p-1"
              >
                {MARCAS.map((m) => (
                  // biome-ignore lint/a11y/useSemanticElements: botão com aparência de aba, mais fácil de tocar que um radio
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={marca === m.id && !busca}
                    onClick={() => {
                      setMarca(m.id);
                      setBusca("");
                      setLimite(POR_VEZ);
                    }}
                    className={cn(
                      "min-h-11 rounded-full text-sm font-bold tracking-wide uppercase transition-colors",
                      marca === m.id && !busca ? "bg-giz text-carvao" : "text-giz/70 hover:text-giz",
                    )}
                  >
                    {m.nome}
                    {catalogo ? (
                      <span className="ml-1.5 font-semibold opacity-60">
                        {catalogo[m.id].length.toLocaleString("pt-BR")}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>

              <label className="relative block">
                <span className="sr-only">Buscar cor pelo nome ou código</span>
                <input
                  type="search"
                  value={busca}
                  onChange={(e) => {
                    setBusca(e.target.value);
                    setLimite(POR_VEZ);
                  }}
                  placeholder="Busque pelo nome ou código"
                  className="min-h-12 w-full rounded-full bg-carvao px-5 text-base text-giz sm:text-[0.9375rem] ring-1 ring-giz/15 placeholder:text-giz/45 focus:ring-2 focus:ring-amarelo focus:outline-none"
                />
              </label>

              <Faixa
                fundo="var(--color-grafite)"
                role="tablist"
                aria-label="Famílias de cor"
                className="-mx-1 flex gap-1.5 px-1 pb-1"
              >
                {FAMILIAS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={familia === f.id && !busca}
                    aria-controls={`${id}-cores`}
                    onClick={() => {
                      setFamilia(f.id);
                      setBusca("");
                      setLimite(POR_VEZ);
                    }}
                    className="chip-vidro inline-flex min-h-9 items-center gap-2 px-3 text-[0.8125rem] aria-selected:bg-[linear-gradient(180deg,rgb(255_228_92/0.95),rgb(255_204_0/0.88))] aria-selected:text-carvao aria-selected:[text-shadow:none]"
                  >
                    <span
                      aria-hidden="true"
                      className="size-3 rounded-full"
                      style={{ background: f.amostra }}
                    />
                    {f.nome}
                  </button>
                ))}
              </Faixa>

              <div id={`${id}-cores`} role="tabpanel" aria-live="polite">
                {buscando ? (
                  <p className="mb-2 text-sm text-giz/70">
                    {lista.length
                      ? `${lista.length} ${lista.length === 1 ? "cor encontrada" : "cores encontradas"} na Coral e na Iquine`
                      : "Nenhuma cor com esse nome. Mande a foto da cor que a gente acha a mais parecida."}
                  </p>
                ) : catalogo && lista.some((c) => seloDaCor(c)) ? (
                  <p className="mb-2 text-[0.8125rem] leading-snug text-giz/70">
                    <span className="font-bold text-amarelo">★ Mais pedidas</span> vêm primeiro: são as cores
                    que a {nomeMarca(marca)} já vende prontas na lata, as que mais saem.
                  </p>
                ) : null}
                {catalogo && lista.length ? (
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[0.8125rem] font-semibold text-giz">
                      Toque numa cor para pintar a parede
                    </p>
                    <BotaoFixar fixa={fixa} onClick={() => setFixa((v) => !v)} pequeno />
                  </div>
                ) : null}
                {/* cada cor é uma plaquinha de leque: a cor em cima, o nome, a marca e o código embaixo */}
                <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {catalogo
                    ? lista.slice(0, limite).map((c) => {
                        const selo = seloDaCor(c);
                        return (
                          <li key={`${c.marca}-${c.nome}-${c.codigo}-${c.hex}`}>
                            <button
                              type="button"
                              onClick={() => escolher(c)}
                              aria-pressed={mesma(c, cor)}
                              aria-label={`${rotulo(c)}${selo ? (selo.tipo === "ano" ? `, cor do ano ${selo.ano}` : ", uma das mais pedidas") : ""}`}
                              className={cn(
                                "flex w-full flex-col overflow-hidden rounded-xl bg-carvao text-left ring-1 ring-giz/10 transition-[transform,box-shadow] hover:-translate-y-0.5 hover:ring-giz/40 active:scale-[0.97]",
                                mesma(c, cor) && "ring-3 ring-amarelo hover:ring-amarelo",
                              )}
                            >
                              <span
                                aria-hidden="true"
                                className="relative block aspect-[4/3] w-full"
                                style={{ background: c.hex }}
                              >
                                {selo ? (
                                  <span
                                    className={cn(
                                      "absolute top-1 left-1 max-w-[calc(100%-0.5rem)] truncate rounded-full px-1.5 py-0.5 text-[0.625rem] leading-none font-bold",
                                      selo.tipo === "ano"
                                        ? "bg-amarelo text-carvao"
                                        : "bg-carvao/80 text-amarelo",
                                    )}
                                  >
                                    {selo.tipo === "ano" ? `Cor do ano ${selo.ano}` : "★ Mais pedida"}
                                  </span>
                                ) : null}
                              </span>
                              <span className="flex flex-1 flex-col gap-0.5 px-2 pt-1.5 pb-2">
                                <span className="line-clamp-2 min-h-[2lh] text-[0.75rem] leading-tight font-semibold">
                                  {c.nome}
                                </span>
                                <span className="truncate text-[0.6875rem] leading-tight text-giz/55">
                                  {buscando
                                    ? `${nomeMarca(c.marca)}${c.codigo ? ` ${c.codigo}` : ""}`
                                    : c.codigo
                                      ? `Cód. ${c.codigo}`
                                      : nomeMarca(c.marca)}
                                </span>
                              </span>
                            </button>
                          </li>
                        );
                      })
                    : Array.from({ length: POR_VEZ }, (_, i) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: espaços fixos enquanto o catálogo carrega
                        <li key={i} className="h-28 animate-pulse rounded-xl bg-giz/8" />
                      ))}
                </ul>
                {lista.length > limite ? (
                  <button
                    type="button"
                    onClick={() => setLimite((l) => l + POR_VEZ * 2)}
                    className="mt-3 w-full rounded-full py-2.5 text-sm font-semibold text-giz/80 ring-1 ring-giz/15 transition-colors hover:text-giz hover:ring-giz/35"
                  >
                    Ver mais cores (mostrando {limite} de {lista.length})
                  </button>
                ) : null}
              </div>

              <div className="mt-auto rounded-2xl bg-carvao/70 p-4 text-sm text-giz/75">
                <p>
                  {total ? `${total.toLocaleString("pt-BR")} cores dos catálogos. ` : ""}A cor na tela é
                  aproximada: na loja você confere no leque antes de tingir.
                </p>
                <button
                  type="button"
                  onClick={() => abrirWhatsApp(MENSAGEM.corFoto, "fabrica_cores_foto")}
                  className="mt-2 font-semibold text-amarelo underline-offset-4 hover:underline"
                >
                  Tem uma foto da cor? Mande no WhatsApp que a gente acha.
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Voltar
        alvo={paredeRef}
        area={catalogoRef}
        destaque={`${cor.marca}-${cor.nome}-${cor.hex}`}
        rotulo={`Voltar ao início do catálogo de cores (cor escolhida: ${cor.nome})`}
      >
        <span className="voltar-amostra" style={{ background: cor.hex }} />
      </Voltar>
    </section>
  );
}

/** O "+" de guardar a cor na paleta, com o nome escrito (só o "+" passava despercebido). */
function BotaoPaleta({ naPaleta, onClick }: { naPaleta: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={naPaleta}
      aria-label={naPaleta ? "Tirar esta cor da paleta" : "Guardar esta cor na paleta"}
      className="inline-flex min-h-10 flex-none items-center justify-center gap-1.5 rounded-full px-3 text-[0.8125rem] font-bold whitespace-nowrap ring-1 ring-giz/30 transition-colors hover:bg-giz/10 active:scale-95 aria-pressed:bg-giz aria-pressed:text-carvao aria-pressed:ring-giz"
    >
      <span aria-hidden="true" className="text-base leading-none">
        {naPaleta ? "✓" : "+"}
      </span>
      {naPaleta ? "Na paleta" : "Guardar na paleta"}
    </button>
  );
}

/**
  Liga e desliga a parede presa no topo enquanto a pessoa desce pelas cores. Solta, ele é amarelo e
  pulsa algumas vezes (passava despercebido); fixada, ele fica discreto, com o ✓, e solta ao tocar.
*/
function BotaoFixar({
  fixa,
  onClick,
  pequeno = false,
}: {
  fixa: boolean;
  onClick: () => void;
  /** A versão menor, na linha logo acima das cores. */
  pequeno?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={fixa}
      title={fixa ? "Soltar a parede" : "Deixar a parede fixa na tela para ver a cor ao tocar"}
      aria-label={fixa ? "Soltar a parede da tela" : "Fixar a parede na tela para ver a cor ao tocar"}
      className={cn(
        "inline-flex flex-none items-center justify-center gap-1.5 rounded-full font-bold whitespace-nowrap transition-colors active:scale-95",
        pequeno ? "min-h-9 px-3 text-xs" : "min-h-10 px-3 text-[0.8125rem]",
        fixa
          ? "text-giz ring-1 ring-giz/30 hover:bg-giz/10"
          : "chama-atencao bg-amarelo text-carvao shadow-[0_6px_18px_-8px_rgb(255_212_4/0.8)] hover:brightness-105",
      )}
    >
      {fixa ? <span aria-hidden="true">✓</span> : <IconeFixar tamanho={15} />}
      {fixa ? "Parede fixada" : "Fixar a parede"}
    </button>
  );
}
