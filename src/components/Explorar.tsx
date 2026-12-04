import { type ReactNode, useEffect, useRef, useState } from "react";
import { CATEGORIA, CATEGORIAS, type CategoriaId } from "@/data/categorias";
import { nomeAcabamento } from "@/data/pisos";
import { busca, buscaAtalhos, buscaCores, buscaPisos } from "@/lib/busca";
import { type Catalogo, carregarCores, nomeMarca } from "@/lib/catalogo";
import { abrirWhatsApp, MENSAGEM } from "@/lib/contato";
import { useEstoque } from "@/lib/estoque";
import { buscarNoCatalogoDePisos, mostrarCor, mostrarPiso } from "@/lib/eventos";
import { usePecasDaLoja } from "@/lib/pecas";
import { irPara, semReducao } from "@/lib/revelar";
import { cn } from "@/lib/utils";
import { Desenho } from "./Desenhos";
import { IconeFechar, IconeSeta, IconeWhatsApp } from "./Icones";

/*
  As categorias moram dentro da busca do início. Tocar numa categoria abre o que tem dentro dela;
  digitar procura em tudo do site: nas subcategorias, em todas as peças de piso, nas cores (Coral e
  Iquine) e nas outras partes do site (lojas, horário, WhatsApp, orçamento, história, Instagram).
  Produto abre o WhatsApp pedindo orçamento; piso e cor descem até o simulador e o provador,
  já com o achado escolhido.
*/
type Props = {
  q: string;
  cat: CategoriaId | null;
  setCat: (c: CategoriaId | null) => void;
  limpar: () => void;
};

function Bloco({ titulo, extra, children }: { titulo: string; extra?: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-6 first:mt-5">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h3 className="text-xs font-bold tracking-[0.12em] text-mudo uppercase">{titulo}</h3>
        {extra}
      </div>
      {children}
    </section>
  );
}

/** A porta grande de uma seção (Fábrica de Cores, simulador de pisos). */
function Porta({
  fundo,
  grande,
  nome,
  chamada,
  onClick,
}: {
  fundo: string;
  grande: string;
  nome: string;
  chamada: string;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="group flex size-full flex-col overflow-hidden rounded-xl bg-carvao text-left text-giz"
      >
        <span aria-hidden="true" className={cn("relative block aspect-[4/3] w-full", fundo)}>
          <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(24_24_26/0.85),transparent_70%)]" />
          <span className="titulo absolute bottom-2 left-3 text-[1.7rem] text-giz">{grande}</span>
        </span>
        <span className="flex flex-1 flex-col gap-2 p-3">
          <span className="text-[0.95rem] leading-snug font-semibold">{nome}</span>
          <span className="mt-auto inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-amarelo uppercase">
            {chamada}
            <IconeSeta tamanho={12} className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </span>
      </button>
    </li>
  );
}

const grade = "grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4";

export function Explorar({ q, cat, setCat, limpar }: Props) {
  const painel = useRef<HTMLDivElement | null>(null);
  const [catalogo, setCatalogo] = useState<Catalogo | null>(null);
  const estoque = useEstoque();
  // as peças cadastradas pela loja também entram na busca
  usePecasDaLoja();
  const texto = q.trim();
  const digitou = texto.length >= 2;
  const aberto = !!cat || digitou;

  // as cores só chegam quando a pessoa começa a digitar
  useEffect(() => {
    if (digitou && !catalogo) carregarCores().then(setCatalogo, () => {});
  }, [digitou, catalogo]);

  const todos = aberto ? busca(digitou ? texto : "", cat) : [];
  const pisos = digitou && (!cat || cat === "porcelanatos") ? buscaPisos(texto, estoque) : null;
  const atalhos = digitou && !cat ? buscaAtalhos(texto) : [];
  const cores = digitou && (!cat || cat === "tintas") ? buscaCores(texto, catalogo) : null;
  const categoria = cat ? CATEGORIA[cat] : null;
  // produto que só bateu no nome da categoria sai quando a busca achou cor ou piso de verdade
  const outros = (pisos?.lista.length ?? 0) + (cores?.lista.length ?? 0);
  const achados = outros ? todos.filter((a) => a.forte) : todos;

  const portaCores = (cat === "tintas" && !digitou) || !!cores?.geral;
  const portaPisos = (cat === "porcelanatos" && !digitou) || !!pisos?.geral;
  const total = achados.length + (pisos?.total ?? 0) + (cores?.total ?? 0) + atalhos.length;
  const algo = total > 0 || portaCores || portaPisos;

  // ao abrir (ou trocar de categoria), traz o painel para a tela
  const chave = `${cat ?? ""}|${digitou ? "q" : ""}`;
  // biome-ignore lint/correctness/useExhaustiveDependencies: rola só quando a categoria ou o modo mudam
  useEffect(() => {
    if (!aberto || !painel.current) return;
    painel.current.scrollIntoView({ behavior: semReducao() ? "smooth" : "auto", block: "nearest" });
  }, [chave]);

  const titulo = digitou ? `“${texto}”${categoria ? ` em ${categoria.curto}` : ""}` : (categoria?.nome ?? "");

  return (
    <div className="text-left">
      <fieldset className="rolagem-x -mx-4 m-0 flex min-w-0 gap-2 border-0 p-0 px-4 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0">
        <legend className="sr-only">Categorias</legend>
        {CATEGORIAS.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={cat === c.id}
            onClick={() => setCat(cat === c.id ? null : c.id)}
            className="chip-vidro"
          >
            {c.curto}
          </button>
        ))}
      </fieldset>

      {aberto ? (
        <div
          ref={painel}
          id="resultados"
          className="mt-4 scroll-mb-6 rounded-2xl bg-giz p-4 text-texto shadow-[0_30px_70px_-30px_rgb(0_0_0/0.8)] sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="titulo text-[1.5rem] sm:text-[1.9rem]">{titulo}</p>
              <p className="mt-1 text-sm text-mudo" aria-live="polite">
                {total
                  ? `${total} ${total === 1 ? "resultado" : "resultados"}. Toque para ver ou pedir orçamento.`
                  : algo
                    ? "Escolha por onde começar."
                    : "Nada com esse nome por aqui."}
              </p>
            </div>
            <button
              type="button"
              onClick={limpar}
              className="botao botao-linha botao-sm size-10 flex-none p-0"
              aria-label="Fechar"
            >
              <IconeFechar tamanho={18} />
            </button>
          </div>

          {algo ? (
            <>
              {/* o resto do site: lojas, horário, WhatsApp, orçamento, história, Instagram... */}
              {atalhos.length ? (
                <Bloco titulo="No site">
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {atalhos.map((a) => (
                      <li key={a.id}>
                        <button
                          type="button"
                          onClick={() =>
                            a.secao ? irPara(a.secao) : abrirWhatsApp(MENSAGEM.vendedor, "busca_atalho")
                          }
                          className="group flex w-full items-center gap-3 rounded-xl bg-cimento p-3 text-left ring-1 ring-cimento-2 transition-[box-shadow,transform] hover:ring-carvao/30 active:scale-[0.99]"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block text-[0.95rem] leading-snug font-semibold">
                              {a.titulo}
                            </span>
                            <span className="block text-xs leading-snug text-mudo">{a.texto}</span>
                          </span>
                          {a.secao ? (
                            <IconeSeta
                              tamanho={14}
                              className="flex-none transition-transform group-hover:translate-x-0.5"
                            />
                          ) : (
                            <IconeWhatsApp tamanho={18} />
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                </Bloco>
              ) : null}
              {achados.length || portaCores || portaPisos ? (
                <Bloco titulo={digitou ? "Produtos" : "Na loja"}>
                  <ul className={grade}>
                    {portaCores ? (
                      <Porta
                        fundo="bg-[conic-gradient(from_200deg,#e63946,#f4a261,#ffd404,#8ac926,#2a9d8f,#1d70b8,#6a4c93,#e63946)]"
                        grande="+2 mil cores"
                        nome="Fábrica de Cores Coral e Iquine"
                        chamada="Escolher minha cor"
                        onClick={() => irPara("fabrica-de-cores")}
                      />
                    ) : null}
                    {portaPisos ? (
                      <Porta
                        fundo="bg-[linear-gradient(135deg,#f1eee9_0_40%,#b2875c_40%_70%,#8f8f8b_70%)]"
                        grande="Simulador"
                        nome="Pisos e porcelanatos"
                        chamada="Montar meu piso"
                        onClick={() => irPara("pisos")}
                      />
                    ) : null}
                    {achados.map(({ sub, categoria: c }) => (
                      <li key={`${c.id}-${sub.id}`}>
                        <button
                          type="button"
                          onClick={() =>
                            abrirWhatsApp(MENSAGEM.sub(sub.nome, c.nome), `sub:${c.id}:${sub.id}`)
                          }
                          className="group flex size-full flex-col overflow-hidden rounded-xl bg-cimento text-left ring-1 ring-cimento-2 transition-shadow hover:ring-carvao/30"
                        >
                          <span className="block aspect-[4/3] w-full overflow-hidden" aria-hidden="true">
                            <span className="block size-full transition-transform duration-500 ease-(--ease-saida) group-hover:scale-105">
                              <Desenho id={sub.id} nome={sub.nome} />
                            </span>
                          </span>
                          <span className="flex flex-1 flex-col gap-2 p-3">
                            <span>
                              <span className="block text-[0.95rem] leading-snug font-semibold">
                                {sub.nome}
                              </span>
                              {!cat ? <span className="block text-xs text-mudo">{c.curto}</span> : null}
                            </span>
                            <span className="pilula-zap mt-auto self-start">
                              <IconeWhatsApp tamanho={14} />
                              Orçamento
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </Bloco>
              ) : null}

              {pisos?.lista.length ? (
                <Bloco
                  titulo={pisos.soEstoque ? "Pisos e porcelanatos em estoque" : "Pisos e porcelanatos"}
                  extra={
                    <span className="text-xs text-mudo">
                      {pisos.total > pisos.lista.length
                        ? `${pisos.lista.length} de ${pisos.total}`
                        : pisos.total}
                    </span>
                  }
                >
                  <ul className={grade}>
                    {pisos.lista.map((p) => (
                      <li key={p.id}>
                        <button
                          type="button"
                          onClick={() => mostrarPiso({ id: p.id })}
                          className="group flex size-full flex-col overflow-hidden rounded-xl bg-cimento text-left ring-1 ring-cimento-2 transition-[box-shadow,transform] hover:-translate-y-0.5 hover:ring-carvao/30 active:scale-[0.98]"
                        >
                          <span className="block bg-cimento-2 p-2" aria-hidden="true">
                            {p.foto ? (
                              <img
                                src={`/img/${p.foto}.webp`}
                                alt=""
                                width={160}
                                height={160}
                                loading="lazy"
                                decoding="async"
                                className="block aspect-square w-full rounded-[3px] object-cover shadow-[0_1px_2px_rgb(0_0_0/0.18),0_8px_14px_-8px_rgb(0_0_0/0.45)]"
                              />
                            ) : (
                              <span
                                className="block aspect-square w-full rounded-[3px]"
                                style={{ background: p.base }}
                              />
                            )}
                          </span>
                          <span className="flex flex-1 flex-col gap-1 p-3">
                            <span className="block text-[0.95rem] leading-snug font-semibold">{p.nome}</span>
                            {estoque?.has(p.id) || p.lancamento ? (
                              <span className="flex flex-wrap gap-1">
                                {estoque?.has(p.id) ? (
                                  <span className="rounded-full bg-zap-escuro px-1.5 py-0.5 text-[0.625rem] leading-none font-bold text-giz">
                                    Em estoque
                                  </span>
                                ) : null}
                                {p.lancamento ? (
                                  <span className="rounded-full bg-amarelo px-1.5 py-0.5 text-[0.625rem] leading-none font-bold text-carvao">
                                    Lançamento
                                  </span>
                                ) : null}
                              </span>
                            ) : null}
                            <span className="block text-xs text-mudo">
                              <strong className="text-texto tabular-nums">{p.formato} cm</strong> ·{" "}
                              {nomeAcabamento(p.acabamento)}
                            </span>
                            <span className="mt-auto inline-flex items-center gap-1.5 pt-1 text-xs font-bold tracking-wide text-carvao uppercase">
                              Ver em 3D
                              <IconeSeta tamanho={12} />
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  {pisos.total > pisos.lista.length ? (
                    <button
                      type="button"
                      onClick={() =>
                        buscarNoCatalogoDePisos({ texto: pisos.texto, soEstoque: pisos.soEstoque })
                      }
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
                    >
                      Ver todas as {pisos.total} no catálogo de pisos
                      <IconeSeta tamanho={14} />
                    </button>
                  ) : null}
                </Bloco>
              ) : null}

              {cores?.lista.length ? (
                <Bloco
                  titulo="Cores Coral e Iquine"
                  extra={
                    <span className="text-xs text-mudo">
                      {cores.total > cores.lista.length
                        ? `${cores.lista.length} de ${cores.total}`
                        : cores.total}
                    </span>
                  }
                >
                  <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                    {cores.lista.map((c) => (
                      <li key={`${c.marca}-${c.nome}-${c.codigo}-${c.hex}`}>
                        <button
                          type="button"
                          onClick={() => mostrarCor(c)}
                          aria-label={`Ver a cor ${nomeMarca(c.marca)} ${c.nome}${c.codigo ? ` ${c.codigo}` : ""} na parede`}
                          className="flex w-full flex-col overflow-hidden rounded-xl bg-cimento text-left ring-1 ring-cimento-2 transition-[transform,box-shadow] hover:-translate-y-0.5 hover:ring-carvao/30"
                        >
                          <span
                            aria-hidden="true"
                            className="block aspect-[4/3] w-full"
                            style={{ background: c.hex }}
                          />
                          <span className="flex flex-col gap-0.5 px-2 pt-1.5 pb-2">
                            <span className="line-clamp-2 min-h-[2lh] text-[0.75rem] leading-tight font-semibold">
                              {c.nome}
                            </span>
                            <span className="truncate text-[0.6875rem] leading-tight text-mudo">
                              {nomeMarca(c.marca)}
                              {c.codigo ? ` ${c.codigo}` : ""}
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  {cores.total > cores.lista.length ? (
                    <button
                      type="button"
                      onClick={() => irPara("fabrica-de-cores")}
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
                    >
                      Ver todas as cores no provador
                      <IconeSeta tamanho={14} />
                    </button>
                  ) : null}
                </Bloco>
              ) : null}
            </>
          ) : (
            <div className="mt-5 flex flex-col items-start gap-3 rounded-xl bg-cimento p-5">
              <p className="max-w-[46ch] text-mudo">
                A loja tem muito mais do que cabe aqui. Pergunte direto para um vendedor.
              </p>
              <button
                type="button"
                onClick={() => abrirWhatsApp(MENSAGEM.busca(texto), "busca_sem_resultado")}
                className="botao botao-zap botao-sm"
              >
                <IconeWhatsApp tamanho={17} />
                Perguntar no WhatsApp
              </button>
            </div>
          )}

          {categoria && !digitou ? (
            <button
              type="button"
              onClick={() => abrirWhatsApp(MENSAGEM.categoria(categoria.nome), `categoria:${categoria.id}`)}
              className="botao botao-amarelo mt-5 w-full sm:w-auto"
            >
              <IconeWhatsApp tamanho={19} />
              Orçar {categoria.curto.toLowerCase()}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
