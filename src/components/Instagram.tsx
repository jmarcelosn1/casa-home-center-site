import { INSTAGRAM, INSTAGRAM_USUARIO } from "@/lib/contato";
import { rastrear } from "@/lib/rastreio";
import { IconeInstagram } from "./Icones";

/*
  O Instagram da loja em dois lados separados por uma barra curva: à esquerda, no amarelo, o convite e o
  botão de seguir; à direita, no escuro, o perfil como ele aparece no celular (print do perfil, sem a
  linha de quem segue e sem os botões, em public/img/instagram/perfil.webp). Tocar no celular ou no
  botão abre o perfil.
  No celular os dois lados ficam um embaixo do outro, com a curva no alto do bloco escuro.

  Para mostrar as publicações ao vivo, ligue um serviço de feed (Behold, SnapWidget ou a Instagram Graph
  API numa função do servidor, que guarda o token) e mostre as publicações no lugar do print.
*/

export function Instagram() {
  const abrir = (origem: string) => rastrear("clique_instagram", { origem });
  return (
    <section
      id="instagram"
      aria-labelledby="insta-titulo"
      className="scroll-mt-(--header-h) relative isolate overflow-hidden bg-amarelo text-giz"
    >
      {/* no computador: o lado direito escuro, com a borda curva e um fio amarelo-forte acompanhando */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-y-0 right-0 -z-10 hidden h-full w-[58%] lg:block"
      >
        <path d="M16 0 C 1 30, 1 70, 16 100 L100 100 L100 0 Z" fill="var(--color-carvao)" />
        <path
          d="M16 0 C 1 30, 1 70, 16 100"
          fill="none"
          stroke="var(--color-amarelo-forte)"
          strokeWidth="6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="contorno">
        <div className="largura revela grid items-center lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:gap-20">
          {/*
            letra branca sobre o amarelo: uma sombra escura suave atrás de toda a região do texto (não letra
            por letra), como uma mancha desfocada, para o branco ficar legível
          */}
          <div className="relative isolate py-14 sm:py-20">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-6 inset-y-6 -z-10 rounded-[3rem] bg-[radial-gradient(ellipse_at_40%_45%,rgb(24_24_26/0.26),rgb(24_24_26/0.12)_55%,transparent_78%)] blur-3xl"
            />
            <h2 id="insta-titulo" className="titulo text-[clamp(2rem,5.2vw,3.4rem)]">
              Acompanhe a loja no Instagram
            </h2>
            <p className="texto-apoio mt-4 max-w-[40ch] font-medium text-giz">
              Chegadas de produtos, ofertas, cores feitas na hora e o dia a dia das duas lojas em{" "}
              <strong className="font-extrabold">{INSTAGRAM_USUARIO}</strong>.
            </p>
            <a
              href={INSTAGRAM}
              target="_blank"
              rel="noopener"
              onClick={() => abrir("secao")}
              className="botao botao-insta mt-7 w-full [text-shadow:none] sm:w-auto"
            >
              <IconeInstagram tamanho={20} />
              Seguir no Instagram
            </a>
          </div>

          {/* o lado escuro; no celular ele sangra até as bordas e ganha a curva no alto */}
          <div className="relative bg-carvao py-12 text-giz max-lg:-mx-(--gutter) max-lg:px-(--gutter) lg:bg-transparent lg:py-16">
            <svg
              aria-hidden="true"
              viewBox="0 0 100 10"
              preserveAspectRatio="none"
              // a curva entra 2 px por cima do bloco escuro: sem isso, no iPhone sobrava uma fresta fina
              // (uma linha amarela) entre os dois
              className="absolute inset-x-0 bottom-[calc(100%-2px)] h-12 w-full lg:hidden"
            >
              <path d="M0 10 C 30 0, 70 0, 100 10 Z" fill="var(--color-carvao)" />
            </svg>

            <div className="flex flex-col items-center gap-7 sm:flex-row sm:items-center sm:justify-center sm:gap-8">
              {/* o perfil num iPhone (tocar abre o Instagram da loja) */}
              <a
                href={INSTAGRAM}
                target="_blank"
                rel="noopener"
                onClick={() => abrir("perfil")}
                aria-label={`Abrir o perfil ${INSTAGRAM_USUARIO} no Instagram: 339 posts e 12,2 mil seguidores`}
                className="iphone w-[min(76vw,19.5rem)] flex-none"
              >
                <Iphone />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/*
  Um iPhone desenhado em CSS (classes .iphone-* no src/index.css), na proporção do aparelho: moldura de
  titânio com os botões laterais, a Dynamic Island, a barra de status, e na tela o print do perfil. O
  print é cortado em dois, entre a bio e as abas, para entrar a fileira "Seguir / Mensagem" no lugar
  dela; embaixo, a barra de abas do Instagram e a barrinha do iPhone. Tudo cresce junto (uma unidade =
  1/425 da largura do aparelho), então fica nítido em qualquer tela.
*/
function Iphone() {
  const print = (parte: "a" | "b") => (
    <span className={`iphone-print iphone-print-${parte}`}>
      <img
        src="/img/instagram/perfil.webp"
        width={720}
        height={1116}
        alt=""
        loading="lazy"
        decoding="async"
      />
    </span>
  );
  return (
    <span className="iphone-corpo">
      <span className="iphone-botao iphone-acao" />
      <span className="iphone-botao iphone-vol1" />
      <span className="iphone-botao iphone-vol2" />
      <span className="iphone-botao iphone-power" />
      <span className="iphone-borda">
        <span className="iphone-tela">
          <span className="iphone-status">
            <span className="iphone-hora">9:41</span>
            <span className="iphone-ilha" />
            <span className="iphone-icones">
              <svg viewBox="0 0 18 12" aria-hidden="true" fill="currentColor">
                <rect x="0" y="8" width="3" height="4" rx="1" />
                <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
                <rect x="10" y="3" width="3" height="9" rx="1" />
                <rect x="15" y="0" width="3" height="12" rx="1" />
              </svg>
              <svg viewBox="0 0 16 12" aria-hidden="true" fill="currentColor">
                <path d="M8 2.3c2.4 0 4.6.9 6.3 2.5l1.2-1.3A10.6 10.6 0 0 0 8 .5 10.6 10.6 0 0 0 .5 3.5l1.2 1.3A9 9 0 0 1 8 2.3Zm0 3.4c1.5 0 2.9.6 4 1.6l1.2-1.3A7.3 7.3 0 0 0 8 4a7.3 7.3 0 0 0-5.2 2l1.2 1.3c1.1-1 2.5-1.6 4-1.6Zm0 3.4c.7 0 1.3.3 1.8.7L8 11.7 6.2 9.8c.5-.4 1.1-.7 1.8-.7Z" />
              </svg>
              <svg viewBox="0 0 27 13" aria-hidden="true" fill="currentColor">
                <rect
                  x="0.5"
                  y="0.5"
                  width="23"
                  height="12"
                  rx="3.6"
                  fill="none"
                  stroke="currentColor"
                  opacity="0.4"
                />
                <rect x="2.2" y="2.2" width="19.6" height="8.6" rx="2.2" />
                <path d="M25 4.3v4.4a2.3 2.3 0 0 0 0-4.4Z" opacity="0.45" />
              </svg>
            </span>
          </span>
          {print("a")}
          <span className="iphone-acoes">
            <span className="iphone-seguir">Seguir</span>
            <span className="iphone-msg">Mensagem</span>
            <span className="iphone-msg iphone-mais">
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <circle cx="9" cy="8" r="3.6" />
                <path d="M2.8 19.5c.9-3.3 3.4-5.2 6.2-5.2s5.3 1.9 6.2 5.2M19 8v6M16 11h6" />
              </svg>
            </span>
          </span>
          {print("b")}
          <span className="iphone-abas">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            >
              <path d="M3.5 10.2 12 3.3l8.5 6.9V20.5h-5.6v-6.1H9.1v6.1H3.5Z" />
            </svg>
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="10.8" cy="10.8" r="7" />
              <path d="m16.2 16.2 4.6 4.6" />
            </svg>
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="5.5" />
              <path d="M12 8v8M8 12h8" />
            </svg>
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="5.5" />
              <path d="M3 8.5h18M8.5 3.4l3 5.1M14.2 3.4l3 5.1" />
              <path d="M10.3 12.2v5l4.3-2.5Z" fill="currentColor" />
            </svg>
            <span className="iphone-avatar">
              <img src="/img/logo-240.webp" width={240} height={152} alt="" loading="lazy" decoding="async" />
            </span>
            <span className="iphone-indicador" />
          </span>
          <span className="iphone-brilho" />
        </span>
      </span>
    </span>
  );
}
