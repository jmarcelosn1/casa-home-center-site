import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

/*
  Menu em tela cheia "Sterling Gate" (kinetic navigation) com a animação do componente original, só
  com as cores da Casa Home Center:
  - abrir: o botão troca "Menu" por "Fechar" rolando (stagger 0,2 s) e o + gira 315°, enquanto o véu
    aparece e os três painéis entram da direita, um atrás do outro (stagger 0,12 s, 0,575 s); 0,35 s
    depois os links sobem girando (yPercent 140 → 0, 10° → 0°, stagger 0,05 s) e o rodapé surge;
  - fechar: o véu some e o menu sai pela direita (xPercent 120), com o botão voltando junto;
  - passando o mouse num link, as formas do fundo daquele link entram com um pulinho (back.out);
  - tudo com a curva "0.65, 0.01, 0.05, 0.99" e 0,7 s, como no original.
  Cores: os painéis são amarelo, grafite e carvão (as cores da fachada) e as formas, que no original
  eram índigo, violeta e rosa, viram amarelo, branco e amarelo-claro. Esc fecha.
  O painel fica embaixo do cabeçalho (z-40), então o próprio botão do cabeçalho fecha o menu.
  Vai para o <body> por portal: o cabeçalho tem backdrop-filter, que prenderia um fixed dentro dele.
  Com "reduzir movimento", tudo aparece e some sem animação.
*/

if (typeof window !== "undefined") gsap.registerPlugin(CustomEase);

export type ItemMenu = { href: string; rotulo: string };

/* as três cores das formas, no lugar do índigo, do violeta e do rosa do original */
const A = (a: number) => `rgb(255 212 4 / ${a})`; // amarelo
const B = (a: number) => `rgb(255 255 255 / ${a})`; // branco
const C = (a: number) => `rgb(255 244 194 / ${a})`; // amarelo-claro

/** As formas do fundo do original (mesmo desenho e transparências), uma para cada link. */
const FORMAS: ReactNode[] = [
  // círculos soltos
  <>
    <circle className="forma-el" cx="80" cy="120" r="40" fill={A(0.15)} />
    <circle className="forma-el" cx="300" cy="80" r="60" fill={B(0.12)} />
    <circle className="forma-el" cx="200" cy="300" r="80" fill={C(0.1)} />
    <circle className="forma-el" cx="350" cy="280" r="30" fill={A(0.15)} />
  </>,
  // ondas
  <>
    <path
      className="forma-el"
      d="M0 200 Q100 100, 200 200 T 400 200"
      stroke={A(0.2)}
      strokeWidth="60"
      fill="none"
    />
    <path
      className="forma-el"
      d="M0 280 Q100 180, 200 280 T 400 280"
      stroke={B(0.15)}
      strokeWidth="40"
      fill="none"
    />
  </>,
  // grade de pontos
  <>
    <circle className="forma-el" cx="50" cy="50" r="8" fill={A(0.3)} />
    <circle className="forma-el" cx="150" cy="50" r="8" fill={B(0.3)} />
    <circle className="forma-el" cx="250" cy="50" r="8" fill={C(0.3)} />
    <circle className="forma-el" cx="350" cy="50" r="8" fill={A(0.3)} />
    <circle className="forma-el" cx="100" cy="150" r="12" fill={B(0.25)} />
    <circle className="forma-el" cx="200" cy="150" r="12" fill={C(0.25)} />
    <circle className="forma-el" cx="300" cy="150" r="12" fill={A(0.25)} />
    <circle className="forma-el" cx="50" cy="250" r="10" fill={C(0.3)} />
    <circle className="forma-el" cx="150" cy="250" r="10" fill={A(0.3)} />
    <circle className="forma-el" cx="250" cy="250" r="10" fill={B(0.3)} />
    <circle className="forma-el" cx="350" cy="250" r="10" fill={C(0.3)} />
    <circle className="forma-el" cx="100" cy="350" r="6" fill={A(0.3)} />
    <circle className="forma-el" cx="200" cy="350" r="6" fill={B(0.3)} />
    <circle className="forma-el" cx="300" cy="350" r="6" fill={C(0.3)} />
  </>,
  // manchas orgânicas
  <>
    <path
      className="forma-el"
      d="M100 100 Q150 50, 200 100 Q250 150, 200 200 Q150 250, 100 200 Q50 150, 100 100"
      fill={A(0.12)}
    />
    <path
      className="forma-el"
      d="M250 200 Q300 150, 350 200 Q400 250, 350 300 Q400 250, 350 300 Q300 350, 250 300 Q200 250, 250 200"
      fill={C(0.1)}
    />
  </>,
  // linhas diagonais
  <>
    <line className="forma-el" x1="0" y1="100" x2="300" y2="400" stroke={A(0.15)} strokeWidth="30" />
    <line className="forma-el" x1="100" y1="0" x2="400" y2="300" stroke={B(0.12)} strokeWidth="25" />
    <line className="forma-el" x1="200" y1="0" x2="400" y2="200" stroke={C(0.1)} strokeWidth="20" />
  </>,
];

let easeCriada = false;
function ease() {
  if (!easeCriada) {
    try {
      CustomEase.create("casa-menu", "0.65, 0.01, 0.05, 0.99");
    } catch {
      // sem o CustomEase, fica o padrão do gsap
    }
    easeCriada = true;
  }
  return gsap.parseEase("casa-menu") ? "casa-menu" : "power2.out";
}

/** O botão "Menu/Fechar" do cabeçalho. */
export function BotaoMenu({
  aberto,
  onClick,
  className,
  controla,
}: {
  aberto: boolean;
  onClick: () => void;
  className?: string;
  controla: string;
}) {
  const textos = useRef<HTMLSpanElement>(null);
  const primeiro = useRef(true);

  // como no original: abrindo, os textos rolam um depois do outro (0,2 s); fechando, voltam juntos. Os
  // três tracinhos viram um × (CSS, mesma curva e 0,7 s). Começa no mesmo instante do véu e dos painéis do MenuCinetico.
  useEffect(() => {
    if (primeiro.current) {
      primeiro.current = false;
      return;
    }
    const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = reduz ? 0 : 0.7;
    const e = ease();
    const palavras = textos.current?.children ?? [];
    if (aberto) {
      gsap.fromTo(
        palavras,
        { yPercent: 0 },
        { yPercent: -100, stagger: reduz ? 0 : 0.2, duration: d, ease: e },
      );
    } else {
      gsap.to(palavras, { yPercent: 0, duration: d, ease: e });
    }
  }, [aberto]);

  return (
    <button
      type="button"
      aria-expanded={aberto}
      aria-controls={controla}
      aria-label={aberto ? "Fechar menu" : "Abrir menu"}
      onClick={onClick}
      className={cn("flex h-11 items-center gap-2.5 rounded-full pr-1 pl-3 text-giz", className)}
    >
      <span
        aria-hidden="true"
        className="hidden h-[1.4em] overflow-hidden min-[420px]:block text-[0.9375rem] leading-[1.4] font-bold"
      >
        <span ref={textos} className="flex flex-col">
          <span>Menu</span>
          <span>Fechar</span>
        </span>
      </span>
      <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-amarelo text-carvao">
        {/* os três tracinhos; aberto, o de cima e o de baixo giram num × e o do meio some */}
        <span className="relative block h-3 w-4">
          <span
            className={cn(
              "absolute left-0 h-0.5 w-full rounded-full bg-current transition duration-700 ease-[cubic-bezier(0.65,0.01,0.05,0.99)] motion-reduce:duration-0 top-0",
              aberto && "translate-y-[5px] rotate-45",
            )}
          />
          <span
            className={cn(
              "absolute left-0 h-0.5 w-full rounded-full bg-current transition duration-700 ease-[cubic-bezier(0.65,0.01,0.05,0.99)] motion-reduce:duration-0 top-[5px]",
              aberto && "opacity-0",
            )}
          />
          <span
            className={cn(
              "absolute left-0 h-0.5 w-full rounded-full bg-current transition duration-700 ease-[cubic-bezier(0.65,0.01,0.05,0.99)] motion-reduce:duration-0 top-[10px]",
              aberto && "-translate-y-[5px] -rotate-45",
            )}
          />
        </span>
      </span>
    </button>
  );
}

/** O menu em tela cheia (painel que entra da direita). */
export function MenuCinetico({
  id,
  aberto,
  fechar,
  itens,
  rodape,
}: {
  id: string;
  aberto: boolean;
  fechar: () => void;
  itens: ItemMenu[];
  rodape?: ReactNode;
}) {
  const [montado, setMontado] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const linha = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => setMontado(true), []);

  // abrir e fechar
  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const e = ease();
    const q = gsap.utils.selector(el);
    linha.current?.kill();
    const tl = gsap.timeline({ defaults: { ease: e, duration: reduz ? 0 : 0.7 } });
    linha.current = tl;
    if (aberto) {
      tl.set(el, { display: "block" })
        .set(q(".menu-painel"), { xPercent: 0 })
        .fromTo(q(".menu-veu"), { autoAlpha: 0 }, { autoAlpha: 1 }, "<")
        .fromTo(
          q(".menu-camada"),
          { xPercent: 101 },
          { xPercent: 0, stagger: reduz ? 0 : 0.12, duration: reduz ? 0 : 0.575 },
          "<",
        )
        .fromTo(
          q(".menu-link"),
          { yPercent: 140, rotate: 10 },
          { yPercent: 0, rotate: 0, stagger: reduz ? 0 : 0.05 },
          reduz ? "<" : "<+=0.35",
        )
        .fromTo(
          q("[data-menu-fade]"),
          { autoAlpha: 0, yPercent: 50 },
          { autoAlpha: 1, yPercent: 0, stagger: reduz ? 0 : 0.04, clearProps: "all" },
          reduz ? "<" : "<+=0.2",
        );
      // o primeiro link recebe o foco, para quem navega pelo teclado
      tl.call(() => el.querySelector<HTMLAnchorElement>(".menu-link")?.focus({ preventScroll: true }));
    } else if (el.style.display === "block") {
      tl.to(q(".menu-veu"), { autoAlpha: 0 })
        .to(q(".menu-painel"), { xPercent: 120 }, "<")
        .set(el, { display: "none" });
    }
  }, [aberto, montado]);

  // Esc fecha, como no original
  useEffect(() => {
    if (!aberto) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") fechar();
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [aberto, fechar]);

  // formas do fundo ao passar o mouse nos links
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      for (const item of el.querySelectorAll<HTMLElement>("[data-forma]")) {
        const forma = el.querySelector(`.menu-forma-${item.dataset.forma}`);
        if (!forma) continue;
        const partes = forma.querySelectorAll(".forma-el");
        item.addEventListener("mouseenter", () => {
          gsap.fromTo(
            partes,
            { scale: 0.5, opacity: 0, rotation: -10, transformOrigin: "50% 50%" },
            {
              scale: 1,
              opacity: 1,
              rotation: 0,
              duration: 0.6,
              stagger: 0.08,
              ease: "back.out(1.7)",
              overwrite: "auto",
            },
          );
        });
        item.addEventListener("mouseleave", () => {
          gsap.to(partes, { scale: 0.8, opacity: 0, duration: 0.3, ease: "power2.in", overwrite: "auto" });
        });
      }
    }, el);
    return () => ctx.revert();
  }, [montado]);

  if (!montado) return null;
  return createPortal(
    <div ref={raiz} id={id} className="fixed inset-0 z-40 hidden" aria-hidden={!aberto}>
      {/* véu escuro sobre o site; tocar nele fecha */}
      <button
        type="button"
        tabIndex={-1}
        aria-label="Fechar menu"
        onClick={fechar}
        className="menu-veu absolute inset-0 cursor-default bg-preto/60"
      />
      <nav
        aria-label="Menu"
        className="menu-painel absolute inset-y-0 right-0 flex w-full flex-col overflow-hidden sm:w-[min(36rem,100%)]"
      >
        {/* as três camadas que entram uma atrás da outra */}
        <div aria-hidden="true" className="absolute inset-0">
          <div className="menu-camada absolute inset-0 bg-amarelo" />
          <div className="menu-camada absolute inset-0 bg-grafite" />
          <div className="menu-camada absolute inset-0 bg-carvao bg-[repeating-linear-gradient(90deg,rgb(255_255_255/0.03)_0_1px,transparent_1px_56px)]" />
          {itens.map((m, i) => (
            <svg
              key={m.href}
              viewBox="0 0 400 400"
              fill="none"
              className={`menu-forma-${i} pointer-events-none absolute inset-0 size-full [&_.forma-el]:opacity-0`}
            >
              {FORMAS[i % FORMAS.length]}
            </svg>
          ))}
        </div>

        <div className="relative flex flex-1 flex-col overflow-y-auto px-(--gutter) pt-[calc(var(--header-h)+1.5rem)] pb-8 sm:px-10 deitado:pt-[calc(var(--header-h)+0.75rem)] deitado:pb-4">
          <ul className="flex flex-col deitado:grid deitado:grid-cols-2 deitado:gap-x-4">
            {itens.map((m, i) => (
              <li key={m.href} data-forma={i} className="overflow-hidden">
                <a
                  href={m.href}
                  onClick={fechar}
                  tabIndex={aberto ? 0 : -1}
                  className="menu-link group relative block py-2 text-giz outline-none deitado:py-0.5"
                >
                  <span className="titulo relative z-10 block px-3 text-[clamp(2.1rem,8.5vw,3.4rem)] leading-[1.1] deitado:text-[clamp(1.3rem,7.5vh,1.9rem)]">
                    {m.rotulo}
                  </span>
                  {/* o fundo que acende ao passar o mouse (o nav-link-hover-bg do original) */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 inset-y-1 origin-bottom scale-y-0 rounded-xl bg-giz/8 transition-transform duration-500 ease-[cubic-bezier(0.65,0.05,0,1)] group-hover:scale-y-100 group-focus-visible:scale-y-100 group-focus-visible:bg-amarelo/20"
                  />
                </a>
              </li>
            ))}
          </ul>
          {rodape ? (
            <div data-menu-fade className="mt-auto pt-8 deitado:pt-3">
              {rodape}
            </div>
          ) : null}
        </div>
      </nav>
    </div>,
    document.body,
  );
}

/** O demo do componente original, mantido para referência: menu com os links de exemplo. */
export function Component() {
  const [aberto, setAberto] = useState(false);
  return (
    <div className="bg-carvao p-4">
      <BotaoMenu aberto={aberto} onClick={() => setAberto((a) => !a)} controla="menu-demo" />
      <MenuCinetico
        id="menu-demo"
        aberto={aberto}
        fechar={() => setAberto(false)}
        itens={[
          { href: "#", rotulo: "Quem somos" },
          { href: "#", rotulo: "Pisos" },
          { href: "#", rotulo: "Contato" },
        ]}
      />
    </div>
  );
}
