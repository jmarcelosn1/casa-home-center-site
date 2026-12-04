import { useEffect, useRef } from "react";
import type { Cor } from "./catalogo";
import { irPara } from "./revelar";

/*
  A busca do início fala com o provador de cores e com o simulador de pisos: tocar numa cor ou num
  piso achado manda um aviso (evento do navegador) e desce até a seção, que já abre com ele escolhido.
  "Ver todas" leva a busca para o catálogo de pisos (que abre já filtrado com o mesmo texto).
*/
export type PisoPedido = { id: string };
export type BuscaDePisos = { texto: string; soEstoque: boolean };

type Avisos = { "casa:cor": Cor; "casa:piso": PisoPedido; "casa:busca-piso": BuscaDePisos };

function avisar<K extends keyof Avisos>(nome: K, dados: Avisos[K]) {
  window.dispatchEvent(new CustomEvent(nome, { detail: dados }));
}

export function mostrarCor(cor: Cor) {
  avisar("casa:cor", cor);
  requestAnimationFrame(() => irPara("fabrica-de-cores"));
}

export function mostrarPiso(piso: PisoPedido) {
  avisar("casa:piso", piso);
  requestAnimationFrame(() => irPara("pisos"));
}

export function buscarNoCatalogoDePisos(busca: BuscaDePisos) {
  avisar("casa:busca-piso", busca);
  requestAnimationFrame(() => irPara("pisos"));
}

/** Escuta um aviso enquanto o componente está na tela. */
export function useAviso<K extends keyof Avisos>(nome: K, fazer: (dados: Avisos[K]) => void) {
  const ref = useRef(fazer);
  ref.current = fazer;
  useEffect(() => {
    const ouvir = (e: Event) => ref.current((e as CustomEvent<Avisos[K]>).detail);
    window.addEventListener(nome, ouvir);
    return () => window.removeEventListener(nome, ouvir);
  }, [nome]);
}
