import { useEffect } from "react";

/*
  Entrada suave das seções abaixo da dobra: cada elemento com a classe .revela ganha .visivel
  quando entra na tela. O CSS só esconde quando o JavaScript rodou (html.js), então a página
  pré-renderizada continua inteira para quem está sem JS e para os buscadores.
*/
export function useRevelar() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".revela:not(.visivel)");
    if (!("IntersectionObserver" in window)) {
      for (const el of els) el.classList.add("visivel");
      return;
    }
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            e.target.classList.add("visivel");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    for (const el of els) io.observe(el);
    return () => io.disconnect();
  }, []);
}

export const semReducao = () =>
  typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Desce até a seção descontando o cabeçalho fixo (o scroll-padding-top do html cuida disso). */
export function irPara(id: string) {
  // o Quem somos é uma página própria: abre pelo endereço (src/components/Historia.tsx)
  if (id === "quem-somos") {
    window.location.hash = id;
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: semReducao() ? "smooth" : "auto", block: "start" });
}
