import { useEffect, useLayoutEffect } from "react";

/*
  Animação presa à rolagem: em vez de correr sozinha num tempo fixo (e acabar antes de a pessoa chegar),
  ela anda conforme o dedo desce e volta se a pessoa sobe. `progresso` vai de 0 (o topo do elemento
  ainda está em `inicio` da altura da tela) a 1 (o topo chegou em `fim`).
*/
export type Faixa = { inicio: number; fim: number };

export function progresso(el: Element, { inicio, fim }: Faixa) {
  const vh = window.innerHeight;
  const topo = el.getBoundingClientRect().top;
  return Math.min(1, Math.max(0, (vh * inicio - topo) / (vh * (inicio - fim))));
}

/** Chama `mover` a cada quadro de rolagem (e ao redimensionar), uma vez por quadro no máximo. */
export function useAoRolar(mover: () => void, ativo = true) {
  useEffect(() => {
    if (!ativo) return;
    let pedido = 0;
    const aoRolar = () => {
      if (!pedido)
        pedido = requestAnimationFrame(() => {
          pedido = 0;
          mover();
        });
    };
    mover();
    window.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("resize", aoRolar);
    return () => {
      cancelAnimationFrame(pedido);
      window.removeEventListener("scroll", aoRolar);
      window.removeEventListener("resize", aoRolar);
    };
  }, [mover, ativo]);
}

/**
 * A caneta do HandwrittenResponse presa à rolagem: pausa as animações de escrita de dentro do elemento
 * e devolve uma função que põe a caneta no ponto `p` (0 = nada escrito, 1 = tudo escrito). Com
 * "reduzir movimento" o componente não tem animação e o texto fica inteiro.
 */
export function caneta(el: Element | null) {
  const animacoes = el ? el.getAnimations({ subtree: true }) : [];
  let fim = 0;
  for (const a of animacoes) {
    a.pause();
    fim = Math.max(fim, Number(a.effect?.getComputedTiming().endTime ?? 0));
  }
  return (p: number) => {
    for (const a of animacoes) a.currentTime = p * fim;
  };
}

/**
 * Amortecimento que não depende da velocidade do aparelho: anda `forca` do caminho a cada 1/60 s, seja
 * o celular de 30 ou de 120 quadros por segundo.
 */
export function amortece(atual: number, alvo: number, dtMs: number, forca = 0.14) {
  const k = 1 - (1 - forca) ** (Math.min(dtMs, 80) / (1000 / 60));
  return atual + (alvo - atual) * k;
}

/*
  Prende as animações CSS de dentro de um elemento (a caneta do HandwrittenResponse) à rolagem:
  pausa todas e coloca o tempo de cada uma no ponto que a rolagem pede. Roda antes de pintar, para
  nenhuma palavra aparecer escrita antes da hora. Com "reduzir movimento" o componente não tem
  animação nenhuma e o texto fica inteiro.
*/
export function useAnimacaoNaRolagem(ref: React.RefObject<HTMLElement | null>, faixa: Faixa, ativo: boolean) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!ativo || !el) return;
    const animacoes = el.getAnimations({ subtree: true });
    if (!animacoes.length) return;
    let fim = 0;
    for (const a of animacoes) {
      a.pause();
      fim = Math.max(fim, Number(a.effect?.getComputedTiming().endTime ?? 0));
    }
    let pedido = 0;
    const mover = () => {
      pedido = 0;
      const t = progresso(el, faixa) * fim;
      for (const a of animacoes) a.currentTime = t;
    };
    const aoRolar = () => {
      if (!pedido) pedido = requestAnimationFrame(mover);
    };
    mover();
    window.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("resize", aoRolar);
    return () => {
      cancelAnimationFrame(pedido);
      window.removeEventListener("scroll", aoRolar);
      window.removeEventListener("resize", aoRolar);
    };
  }, [ref, faixa, ativo]);
}
