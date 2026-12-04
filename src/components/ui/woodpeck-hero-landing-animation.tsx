import { Fragment, useEffect, useRef } from "react";
import { MARCOS } from "@/data/historia";
import { carregarCores } from "@/lib/catalogo";
import { carregarEstoque } from "@/lib/estoque";
import { carregarPecasDaLoja } from "@/lib/pecas";

/*
  A abertura do site, igual à do componente "woodpeck hero landing animation" (21st.dev), com a Casa Home
  Center no lugar da marca do exemplo:
  - no lugar da estrela, só o símbolo da logo (o telhado com a faixa amarela, sem o "Casa Home Center",
    em public/img/logo-simbolo.webp). Ele aparece no meio da tela "saindo do zoom" (grande e
    transparente, assentando no tamanho dele), sem girar;
  - como no original, a logo desliza para a esquerda e, ao lado dela, o lema "Ajudando a construir seu
    sonho." surge letra por letra, com "sonho" em amarelo;
  - no fim, a tela sobe inteira como a porta de enrolar da loja abrindo (com o trilho amarelo na borda
    de baixo) e mostra o site já no lugar, sem zoom (o "zoom" do topo do original ficou de fora);
  - a barra de navegação e o topo com foto do original ficaram de fora: o site tem os dele (Cabecalho e o
    vídeo da loja), e a foto vinha de um servidor de fora, que a segurança do site bloqueia.

  Diferente do original (que anda por timers do React), aqui a sequência é toda em CSS (classes .il-* no
  src/index.css): começa no primeiro desenho da página, antes do JavaScript, e nunca fica presa na tela.
  O React só cuida do "pular": um toque, Esc, Enter ou espaço abrem a porta na hora (classe .intro-pulada no
  <html>). Aparece uma vez por visita (public/intro.js marca .sem-intro quando já foi vista nesta aba) e
  não aparece com "reduzir movimento".
*/

/*
  Carregando (em toda recarga): quando o lema termina, entra a barrinha de "Carregando" embaixo dele e
  fica pelo menos MIN_CARREGANDO_MS na tela. Enquanto isso o site inteiro é baixado (pedido da loja:
  nada carregando enquanto a pessoa rola): os dados (pisos em estoque, peças da loja, catálogo de cores),
  todas as fotos da página (as que só viriam ao rolar passam a vir já), as fotos do Quem somos, os mapas
  e as letras. A barra mostra quanto já veio. A porta só abre com tudo isso pronto e o vídeo do topo já
  rodando. Para nunca ficar presa: passados ESPERA_MAX_MS com o carregando na tela, abre de qualquer
  jeito (o que faltar continua chegando) e o CSS também abre sozinho, mesmo sem JavaScript.
  O tempo conta pela própria animação (o fim da entrada do carregando), não pelo relógio da página: assim
  fica certo mesmo quando o celular demora a desenhar a primeira tela.
*/
const MIN_CARREGANDO_MS = 1000;
const ESPERA_MAX_MS = 10000;

/** Espera uma imagem terminar de chegar, dando certo ou não. */
const chegou = (img: HTMLImageElement) =>
  new Promise<void>((ok) => {
    if (img.complete) return ok();
    img.addEventListener("load", () => ok(), { once: true });
    img.addEventListener("error", () => ok(), { once: true });
  });

const doisQuadros = () =>
  new Promise<void>((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok())));

/**
  Baixa o site inteiro e avisa o andamento (0 a 1, sem nunca voltar). Primeiro os dados (até 15%), para
  a grade de pisos já se desenhar com as fotos certas; depois toda foto da página, mesmo as marcadas
  para vir só ao rolar, e as fotos do Quem somos (que é outra página, aberta por botão). Os mapas das
  lojas (Google) também começam a carregar aqui, mas a porta não espera por eles: sozinhos eles levam
  de 5 a 10 s e seguram o resto.
*/
async function baixarTudo(andamento: (p: number) => void) {
  let dados = 0;
  const dadosTotal = 4;
  await Promise.all(
    [carregarEstoque(), carregarPecasDaLoja(), carregarCores(), document.fonts?.ready].map((p) =>
      Promise.resolve(p)
        .catch(() => {})
        .then(() => andamento((++dados / dadosTotal) * 0.15)),
    ),
  );
  // a grade de pisos e o resto redesenham com os dados que chegaram
  await doisQuadros();
  for (const f of document.querySelectorAll("iframe")) if (f.loading === "lazy") f.loading = "eager";
  const naPagina = [...document.images].filter((img) => !img.closest(".il-tela"));
  for (const img of naPagina) if (img.loading === "lazy") img.loading = "eager";
  const fotosHistoria = MARCOS.flatMap((m) => [m.foto, ...(m.fotos ?? [])]).map((f) => {
    const img = new Image();
    img.src = `/img/${f.src}.webp`;
    return img;
  });
  const fotos = [...naPagina, ...fotosHistoria];
  let prontas = 0;
  await Promise.all(
    fotos.map((img) => chegou(img).then(() => andamento(0.15 + (++prontas / fotos.length) * 0.85))),
  );
}

export interface IntroLemaProps {
  /** O lema, letra por letra. */
  lema?: string;
  /** A palavra do lema pintada de amarelo (sem a pontuação). */
  destaque?: string;
  /** O símbolo da logo, sem o nome. */
  simbolo?: string;
}

export default function IntroLema({
  lema = "Ajudando a construir seu sonho.",
  destaque = "sonho",
  simbolo = "/img/logo-simbolo.webp",
}: IntroLemaProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const html = document.documentElement;
    const pular = () => html.classList.add("intro-pulada");

    let aberta = false;
    const abrir = () => {
      if (aberta) return;
      aberta = true;
      html.classList.add("intro-pronta");
    };
    // daqui em diante quem abre a porta é este código (o CSS deixa de abrir sozinho aos 8 s)
    html.classList.add("intro-js");
    const barra = el.querySelector<HTMLElement>(".il-barra");
    const texto = el.querySelector<HTMLElement>(".il-carregando-texto");
    const mostrar = (p: number) => {
      const pct = Math.min(100, Math.round(p * 100));
      barra?.style.setProperty("--progresso", `${pct}%`);
      barra?.setAttribute("data-progresso", "");
      if (texto) texto.textContent = `Carregando ${pct}%`;
    };
    const siteCarregado = new Promise<void>((ok) => {
      if (document.readyState === "complete") ok();
      else window.addEventListener("load", () => ok(), { once: true });
    }).then(() => baixarTudo(mostrar));
    /*
      O vídeo começa a carregar e a tocar AQUI, atrás da tela de abertura: o celular adia o vídeo enquanto
      ele está coberto, então sem isso ele só começava depois que a porta abria (e aparecia parado). A porta
      só abre com o vídeo já rodando ("playing"). Se o play automático estiver bloqueado (Modo Pouca
      Energia do iPhone), não espera: o vídeo some e fica a foto da loja até o primeiro toque. Se o vídeo
      falhar, também não segura a abertura.
    */
    const videoPronto = new Promise<void>((ok) => {
      const v = document.querySelector<HTMLVideoElement>("video.hfh-video");
      if (!v || (!v.paused && v.readyState >= 3)) return ok();
      v.muted = true;
      v.addEventListener("playing", () => ok(), { once: true });
      v.addEventListener("error", () => ok(), { once: true });
      v.querySelector("source:last-of-type")?.addEventListener("error", () => ok(), { once: true });
      if (v.networkState === HTMLMediaElement.NETWORK_EMPTY) v.load();
      v.play().catch(() => {
        // bloqueado: o vídeo some e fica a foto da loja, sem o botão de play do iPhone (halftone-flow-hero)
        // (não adianta esperar o vídeo: ele só roda depois de um toque)
        v.classList.add("hfh-parado");
        ok();
      });
    });
    // o carregando já entrou (fim da animação "il-aparece"): conta o tempo mínimo e o limite a partir daí
    let limite = 0;
    const carregandoNaTela = new Promise<void>((ok) => {
      const c = el.querySelector<HTMLElement>(".il-carregando");
      const entrou = () => {
        limite = window.setTimeout(abrir, ESPERA_MAX_MS);
        window.setTimeout(ok, MIN_CARREGANDO_MS);
      };
      if (!c || getComputedStyle(c).opacity === "1") return entrou();
      c.addEventListener(
        "animationend",
        (e) => {
          if (e.animationName === "il-aparece") entrou();
        },
        { once: true },
      );
    });
    Promise.all([siteCarregado, videoPronto, carregandoNaTela]).then(abrir);
    // segurança extra, se a animação nem rodar
    const ultimo = window.setTimeout(abrir, 15000);
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") pular();
    };
    // quando a tela some de vez, ela sai da página (e o ouvinte de teclado também)
    const fim = (e: AnimationEvent) => {
      if (e.target !== el || !e.animationName.startsWith("il-recolhe")) return;
      el.style.display = "none";
      window.removeEventListener("keydown", tecla);
    };
    el.addEventListener("click", pular);
    window.addEventListener("keydown", tecla);
    el.addEventListener("animationend", fim);
    return () => {
      window.clearTimeout(limite);
      window.clearTimeout(ultimo);
      el.removeEventListener("click", pular);
      window.removeEventListener("keydown", tecla);
      el.removeEventListener("animationend", fim);
    };
  }, []);

  // cada letra ganha o seu número (--i), que atrasa a subida dela; as palavras não quebram no meio
  let i = 0;
  const palavras = lema.split(" ").map((palavra) => {
    const base = palavra.replace(/[.,!?;:]+$/, "");
    const pontuacao = palavra.slice(base.length);
    const amarela = base.toLowerCase() === destaque.toLowerCase();
    const letras = [...base].map((l) => ({ l, i: i++, amarela }));
    const fim = [...pontuacao].map((l) => ({ l, i: i++, amarela: false }));
    return { palavra, letras: [...letras, ...fim] };
  });

  return (
    <div ref={ref} className="il-tela" aria-hidden="true">
      <div className="il-grupo">
        <img
          src={simbolo}
          width={443}
          height={216}
          alt=""
          decoding="async"
          fetchPriority="high"
          className="il-simbolo"
        />
        <p className="il-lema titulo">
          {palavras.map(({ palavra, letras }, p) => (
            <Fragment key={`${palavra}-${letras[0]?.i ?? 0}`}>
              <span className="il-palavra">
                {letras.map(({ l, i: n, amarela }) => (
                  <span key={n} className="il-letra">
                    <span
                      className={amarela ? "il-amarela" : undefined}
                      style={{ "--i": n } as React.CSSProperties}
                    >
                      {l}
                    </span>
                  </span>
                ))}
              </span>
              {/* o espaço fica entre as palavras (é ali que a frase pode quebrar de linha) */}
              {p < palavras.length - 1 ? " " : null}
            </Fragment>
          ))}
        </p>
      </div>
      {/* aparece depois do lema, enquanto o vídeo e o resto do site terminam de carregar */}
      <div className="il-carregando">
        <span className="il-barra" />
        <span className="il-carregando-texto">Carregando</span>
      </div>
    </div>
  );
}
