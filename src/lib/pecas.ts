import { useEffect, useState } from "react";
import { juntarPecas } from "@/data/pisos";

/*
  As peças que a loja cadastrou pelo painel (functions/api/pecas.js). Chegam uma vez, quando o site
  abre, e entram no catálogo (src/data/pisos.ts, juntarPecas). Quem mostra pisos usa usePecasDaLoja()
  para desenhar de novo quando elas chegam.
*/
let pedido: Promise<number> | null = null;

export function carregarPecasDaLoja() {
  pedido ??= fetch("/api/pecas", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : []))
    .then((lista: unknown) => (Array.isArray(lista) ? juntarPecas(lista) : 0))
    .catch(() => 0);
  return pedido;
}

/** Um número que muda quando as peças da loja chegam (para pôr nas dependências de quem lista pisos). */
export function usePecasDaLoja() {
  const [versao, setVersao] = useState(0);
  useEffect(() => {
    let vivo = true;
    carregarPecasDaLoja().then((n) => {
      if (vivo && n) setVersao((v) => v + 1);
    });
    return () => {
      vivo = false;
    };
  }, []);
  return versao;
}
