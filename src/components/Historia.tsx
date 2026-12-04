import { useCallback, useEffect, useRef, useState } from "react";
import { MARCOS, MISSAO, VALORES, VISAO } from "@/data/historia";
import { rastrear } from "@/lib/rastreio";
import { cn } from "@/lib/utils";
import { IconeChevron } from "./Icones";

/*
  Quem somos, no formato do "Quem somos" da Potiguar: apresentação em poucos parágrafos (o texto
  reduzido que a loja mandou), a história em linha do tempo vertical ("Em 1996…") e, no fim, missão,
  visão e valores.
  O visual é o grafite da fachada da loja: painéis grafite com frisos verticais e detalhes amarelos.
  Na página inicial fica só o slogan e o botão "Conheça a nossa história". A história inteira é uma
  página própria (endereço #quem-somos), com o Voltar no alto: o botão abre ela, e o "Quem somos" do
  menu, do rodapé e da busca levam direto para ela, sem pedir outro toque.
  Textos em src/data/historia.ts.
*/

/** Painel grafite com os frisos verticais do revestimento da fachada. */
const GRAFITE =
  "bg-grafite bg-[repeating-linear-gradient(90deg,rgb(255_255_255/0.035)_0_1px,transparent_1px_56px)] ring-1 ring-giz/8";

const QUADROS = [
  { titulo: "Nossa Missão", texto: MISSAO },
  { titulo: "Nossa Visão", texto: VISAO },
];

const B = ({ children }: { children: React.ReactNode }) => <strong className="text-giz">{children}</strong>;

function HistoriaAberta({ voltar }: { voltar: () => void }) {
  return (
    <div id="historia-conteudo" className="mt-10 sm:mt-12">
      {/* a apresentação, no texto que o João Luís mandou (versão reduzida) */}
      <div className="max-w-[68ch]">
        <div className="space-y-5 text-[1.125rem] leading-relaxed text-nevoa sm:text-xl">
          <p>
            Nossa história começou em <B>1996</B>, em Miranda do Norte (MA), quando <B>Michell Oliveira</B>{" "}
            fundou a Casa do Fazendeiro, uma loja voltada ao atendimento das necessidades do homem do campo.
          </p>
          <p>
            Anos depois, com o retorno de seu filho, <B>João Luís Oliveira</B>, formado em Engenharia Civil,
            surgiu a oportunidade de unir a experiência no comércio ao conhecimento na construção civil.
          </p>
          <p>
            Em <B>2020</B>, pai e filho deram os primeiros passos no mercado de materiais de construção. O
            negócio cresceu e, em <B>2021</B>, nasceu a Casa do Fazendeiro Construções.
          </p>
          <p>
            Em <B>outubro de 2022</B>, essa trajetória ganhou um novo capítulo com a inauguração da{" "}
            <B>A Casa Home Center</B>, trazendo uma estrutura mais ampla, variedade de produtos e uma nova
            experiência de compra.
          </p>
          <p>
            Dois anos depois, em <B>outubro de 2024</B>, inauguramos nossa segunda unidade, em{" "}
            <B>Itapecuru Mirim (MA)</B>, consolidando nossa presença na região.
          </p>
          <p>
            Hoje, com lojas em Miranda do Norte e Itapecuru Mirim, oferecemos soluções para construção,
            reforma e decoração, com destaque para pisos, revestimentos, tintas e acabamentos.
          </p>
          <p>
            <B>
              Mais do que vender materiais de construção, acreditamos em fazer parte das conquistas dos nossos
              clientes.
            </B>{" "}
            Seguimos crescendo com trabalho, honestidade, compromisso e respeito, preservando a essência
            familiar que deu origem à nossa história.
          </p>
          <p className="titulo text-[clamp(1.3rem,2.4vw,1.7rem)] text-amarelo">
            A Casa Home Center — Ajudando a construir seu sonho.
          </p>
        </div>
      </div>

      {/* linha do tempo vertical */}
      <h3 className="titulo mt-16 text-[clamp(1.8rem,3.4vw,2.6rem)]">
        Nossa <span className="text-amarelo">história</span>
      </h3>
      <ol className="relative mt-8 border-l-2 border-grafite-claro pl-7 sm:pl-10">
        {MARCOS.map((m) => (
          <li key={m.ano} className="relative pb-10 last:pb-0">
            <span
              aria-hidden="true"
              className="absolute top-1.5 -left-[calc(1.75rem+7px)] size-3 rounded-full bg-amarelo ring-4 ring-carvao sm:-left-[calc(2.5rem+7px)]"
            />
            {/*
              a foto grande, do lado do texto (no celular, embaixo dele). As fotos antigas e pequenas
              (polaroide) ficam na proporção delas e nunca passam do tamanho real, para não borrar. O
              "Hoje" mostra as duas lojas lado a lado.
            */}
            <div
              className={`grid gap-5 overflow-hidden rounded-2xl p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:items-center md:gap-8 ${GRAFITE}`}
            >
              <div>
                <p className="text-sm font-bold tracking-[0.12em] text-amarelo uppercase">
                  {m.ano === "Hoje" ? "Hoje" : `Em ${m.ano}`}
                </p>
                <p className="titulo mt-1 text-xl sm:text-2xl">{m.titulo}</p>
                <p className="mt-2 leading-relaxed text-giz/75 sm:text-lg">{m.texto}</p>
              </div>
              {m.fotos ? (
                <div className="grid gap-4">
                  {[m.foto, ...m.fotos].map((f) => (
                    <figure key={f.src} className="m-0">
                      <img
                        src={`/img/${f.src}.webp`}
                        alt={f.alt}
                        width={f.largura}
                        height={f.altura}
                        loading="lazy"
                        decoding="async"
                        className="w-full rounded-xl"
                        style={{ aspectRatio: `${f.largura} / ${f.altura}` }}
                      />
                      <figcaption className="mt-1.5 text-xs font-semibold text-giz/65">
                        {f.legenda}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : (
                <img
                  src={`/img/${m.foto.src}.webp`}
                  alt={m.foto.alt}
                  width={m.foto.largura}
                  height={m.foto.altura}
                  loading="lazy"
                  decoding="async"
                  className={cn(
                    "w-full rounded-xl object-cover",
                    m.modo === "tela" ? "aspect-[4/3]" : "justify-self-center",
                  )}
                  style={
                    m.modo === "tela"
                      ? { objectPosition: m.foto.foco ?? "50% 50%" }
                      : { maxWidth: m.foto.largura, aspectRatio: `${m.foto.largura} / ${m.foto.altura}` }
                  }
                />
              )}
            </div>
          </li>
        ))}
      </ol>

      {/* missão, visão e valores: no fim, depois da história */}
      <div className="mt-16 grid gap-4 sm:grid-cols-2">
        {QUADROS.map((q) => (
          <div key={q.titulo} className={`relative overflow-hidden rounded-2xl p-6 sm:p-7 ${GRAFITE}`}>
            <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-amarelo" />
            <h3 className="titulo text-2xl text-amarelo">{q.titulo}</h3>
            <p className="mt-3 text-lg leading-relaxed text-giz/85">{q.texto}</p>
          </div>
        ))}
        <div className={`relative overflow-hidden rounded-2xl p-6 sm:col-span-2 sm:p-7 ${GRAFITE}`}>
          <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-amarelo" />
          <h3 className="titulo text-2xl text-amarelo">Nossos Valores</h3>
          <ul className="mt-4 grid gap-4 text-giz/85 sm:grid-cols-2 lg:grid-cols-3">
            {VALORES.map((v) => (
              <li key={v.nome} className="flex gap-2.5">
                <span aria-hidden="true" className="mt-2.5 size-1.5 flex-none rounded-full bg-amarelo" />
                <span>
                  <strong className="block text-giz">{v.nome}</strong>
                  {v.texto}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-14 flex flex-col items-start gap-5 border-t border-giz/15 pt-10 md:flex-row md:items-center md:justify-between">
        <p className="titulo max-w-[30ch] text-[clamp(1.4rem,2.6vw,1.9rem)]">
          <span className="text-amarelo">A Casa Home Center.</span> Uma história construída com trabalho,
          fortalecida pela confiança e movida por sonhos.
        </p>
        <div className="flex w-full flex-col gap-2.5 sm:flex-row md:w-auto">
          <button type="button" onClick={voltar} className="botao botao-vazado flex-none">
            <span
              aria-hidden="true"
              className="grid size-7 flex-none place-items-center rounded-full bg-giz/15"
            >
              <IconeChevron tamanho={15} className="rotate-90" />
            </span>
            Voltar ao site
          </button>
        </div>
      </div>
    </div>
  );
}

/**
  A página do Quem somos: cobre o site inteiro, com a história já aberta e o "Voltar" sempre no alto.
  Fecha no Voltar, no Esc e no voltar do celular; o site fica parado embaixo, no mesmo lugar.
*/
function PaginaQuemSomos({ voltar }: { voltar: () => void }) {
  const voltarRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    const raiz = document.documentElement;
    const rolagem = raiz.style.overflow;
    // o site embaixo não rola enquanto a página está aberta
    raiz.style.overflow = "hidden";
    voltarRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && voltar();
    document.addEventListener("keydown", onKey);
    return () => {
      raiz.style.overflow = rolagem;
      document.removeEventListener("keydown", onKey);
      antes?.focus?.({ preventScroll: true });
    };
  }, [voltar]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quem-somos-titulo"
      className="pagina-quem-somos fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-carvao text-giz"
    >
      {/* a barra do Voltar fica presa no alto enquanto a pessoa lê */}
      <div className="contorno sticky top-0 z-10 border-b border-giz/10 bg-carvao">
        <div className="largura flex h-16 items-center justify-between gap-4">
          <button
            ref={voltarRef}
            type="button"
            onClick={voltar}
            className="inline-flex items-center gap-2.5 rounded-full py-2 pr-4 pl-2 font-bold text-giz ring-1 ring-giz/25 transition-colors hover:bg-giz hover:text-carvao"
          >
            <span
              aria-hidden="true"
              className="grid size-8 place-items-center rounded-full bg-amarelo text-carvao"
            >
              <IconeChevron tamanho={16} className="rotate-90" />
            </span>
            Voltar
          </button>
          <img
            src="/img/logo-lateral-150.webp"
            alt="Casa Home Center"
            width={134}
            height={40}
            className="h-9 w-auto"
          />
        </div>
      </div>

      {/* a margem dos lados (contorno) é a mesma do resto do site */}
      <div className="contorno largura pt-10 pb-16 sm:pt-14 sm:pb-24">
        <p className="rotulo text-giz/70">Quem somos</p>
        <h2 id="quem-somos-titulo" className="titulo mt-4 text-[clamp(2.4rem,7vw,5rem)]">
          Ajudando a construir seu <span className="text-amarelo">sonho.</span>
        </h2>
        <p className="texto-apoio mt-5 max-w-[46ch] text-giz/80">
          Uma história de família, empreendedorismo e sonhos que se transformam em realidade.
        </p>
        <HistoriaAberta voltar={voltar} />
      </div>
    </div>
  );
}

/** O endereço da página do Quem somos (o menu, o rodapé e a busca levam direto para ela). */
export const QUEM_SOMOS = "quem-somos";

export function Historia() {
  const [aberta, setAberta] = useState(false);
  // abriu navegando dentro do site: o Voltar volta no histórico (como o voltar do celular)
  const dentro = useRef(false);

  useEffect(() => {
    const ver = (e?: HashChangeEvent) => {
      const abre = window.location.hash === `#${QUEM_SOMOS}`;
      if (abre && e) {
        dentro.current = true;
        rastrear("abrir_historia");
      }
      setAberta(abre);
    };
    ver();
    window.addEventListener("hashchange", ver);
    return () => window.removeEventListener("hashchange", ver);
  }, []);

  const abrir = () => {
    window.location.hash = QUEM_SOMOS;
  };
  const voltar = useCallback(() => {
    if (dentro.current) window.history.back();
    else {
      // chegou pelo link direto: fecha e fica no site, sem sair dele
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      setAberta(false);
    }
  }, []);

  return (
    <section
      id="sobre"
      aria-labelledby="historia-titulo"
      className="contorno scroll-mt-16 bg-carvao py-16 text-giz sm:py-24"
    >
      <div className="largura">
        <div className="revela grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <div>
            <p className="rotulo text-giz/70">Quem somos</p>
            <h2 id="historia-titulo" className="titulo mt-4 text-[clamp(2.6rem,7.4vw,5.4rem)]">
              Ajudando a construir seu <span className="text-amarelo">sonho.</span>
            </h2>
          </div>
          <div>
            <p className="texto-apoio text-giz/80">
              Uma história de família, empreendedorismo e sonhos que se transformam em realidade.
            </p>
            <button
              type="button"
              onClick={abrir}
              aria-haspopup="dialog"
              className="botao botao-amarelo mt-6 w-full sm:w-auto"
            >
              Conheça a nossa história
              {/* um selinho escuro com o "v" que balança de leve: convida a abrir */}
              <span
                aria-hidden="true"
                className="grid size-7 flex-none place-items-center rounded-full bg-carvao text-amarelo"
              >
                <IconeChevron tamanho={15} className="convite-abrir" />
              </span>
            </button>
          </div>
        </div>
      </div>
      {aberta ? <PaginaQuemSomos voltar={voltar} /> : null}
    </section>
  );
}
