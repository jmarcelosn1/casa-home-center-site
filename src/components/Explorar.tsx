import { useEffect, useRef } from "react";
import { CATEGORIA, CATEGORIAS, type CategoriaId } from "@/data/categorias";
import { busca } from "@/lib/busca";
import { abrirWhatsApp, MENSAGEM } from "@/lib/contato";
import { irPara, semReducao } from "@/lib/revelar";
import { cn } from "@/lib/utils";
import { Desenho } from "./Desenhos";
import { IconeFechar, IconeWhatsApp } from "./Icones";

/*
  As categorias moram dentro da busca do início. Tocar numa categoria abre o que tem dentro dela;
  digitar procura nas subcategorias (dentro da categoria escolhida, se houver uma). Cada cartão
  abre o WhatsApp pedindo orçamento daquele item. Em Tintas, um cartão leva à Fábrica de Cores.
*/
type Props = {
  q: string;
  cat: CategoriaId | null;
  setCat: (c: CategoriaId | null) => void;
  limpar: () => void;
};

export function Explorar({ q, cat, setCat, limpar }: Props) {
  const painel = useRef<HTMLDivElement | null>(null);
  const texto = q.trim();
  const aberto = !!cat || texto.length >= 2;
  const achados = aberto ? busca(texto.length >= 2 ? texto : "", cat) : [];
  const categoria = cat ? CATEGORIA[cat] : null;

  // ao abrir (ou trocar de categoria), traz o painel para a tela
  const chave = `${cat ?? ""}|${texto.length >= 2 ? "q" : ""}`;
  // biome-ignore lint/correctness/useExhaustiveDependencies: rola só quando a categoria ou o modo mudam
  useEffect(() => {
    if (!aberto || !painel.current) return;
    painel.current.scrollIntoView({ behavior: semReducao() ? "smooth" : "auto", block: "nearest" });
  }, [chave]);

  const titulo =
    texto.length >= 2 ? `“${texto}”${categoria ? ` em ${categoria.curto}` : ""}` : (categoria?.nome ?? "");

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
                {achados.length
                  ? `${achados.length} ${achados.length === 1 ? "opção" : "opções"}. Toque para pedir orçamento.`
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

          {achados.length || cat === "tintas" ? (
            <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
              {cat === "tintas" && texto.length < 2 ? (
                <li>
                  <button
                    type="button"
                    onClick={() => irPara("fabrica-de-cores")}
                    className="group flex size-full flex-col overflow-hidden rounded-xl bg-carvao text-left text-giz"
                  >
                    <span
                      aria-hidden="true"
                      className="relative block aspect-[4/3] w-full bg-[conic-gradient(from_200deg,#e63946,#f4a261,#ffd404,#8ac926,#2a9d8f,#1d70b8,#6a4c93,#e63946)]"
                    >
                      <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(24_24_26/0.85),transparent_70%)]" />
                      <span className="titulo absolute bottom-2 left-3 text-[1.9rem] text-giz">2 mil</span>
                    </span>
                    <span className="flex flex-1 flex-col gap-2 p-3">
                      <span className="text-[0.95rem] leading-snug font-semibold">Fábrica de Cores</span>
                      <span className="mt-auto text-xs font-bold tracking-wide text-amarelo uppercase">
                        Escolher minha cor
                      </span>
                    </span>
                  </button>
                </li>
              ) : null}
              {achados.map(({ sub, categoria: c }) => {
                return (
                  <li key={`${c.id}-${sub.id}`}>
                    <button
                      type="button"
                      onClick={() => abrirWhatsApp(MENSAGEM.sub(sub.nome, c.nome), `sub:${c.id}:${sub.id}`)}
                      className="group flex size-full flex-col overflow-hidden rounded-xl bg-cimento text-left ring-1 ring-cimento-2 transition-shadow hover:ring-carvao/30"
                    >
                      <span className="block aspect-[4/3] w-full overflow-hidden" aria-hidden="true">
                        <span className="block size-full transition-transform duration-500 ease-(--ease-saida) group-hover:scale-105">
                          <Desenho id={sub.id} nome={sub.nome} />
                        </span>
                      </span>
                      <span className="flex flex-1 flex-col gap-2 p-3">
                        <span>
                          <span className="block text-[0.95rem] leading-snug font-semibold">{sub.nome}</span>
                          {!cat ? <span className="block text-xs text-mudo">{c.curto}</span> : null}
                        </span>
                        <span className="pilula-zap mt-auto self-start">
                          <IconeWhatsApp tamanho={14} />
                          Orçamento
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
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

          {categoria && texto.length < 2 ? (
            <button
              type="button"
              onClick={() => abrirWhatsApp(MENSAGEM.categoria(categoria.nome), `categoria:${categoria.id}`)}
              className={cn("botao botao-amarelo mt-5 w-full sm:w-auto")}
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
