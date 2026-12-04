import { useEffect, useState } from "react";

/*
  O que a loja tem em estoque: a lista de códigos de piso que o painel (public/admin.html) grava.
  Vem de /api/estoque (functions/api/estoque.js, no Cloudflare); enquanto o painel não tiver salvo
  nenhuma, vale a lista que a loja mandou (public/estoque-inicial.json). Sem a lista (sem internet, ou rodando
  o site fora do Cloudflare), o site mostra todos os pisos sem separar estoque de pedido.
*/
let pedido: Promise<Set<string> | null> | null = null;

const lerLista = (url: string) =>
  fetch(url, { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((d: unknown) => {
      const ids = Array.isArray(d) ? d : (d as { ids?: unknown } | null)?.ids;
      return Array.isArray(ids) ? ids.filter((i): i is string => typeof i === "string") : null;
    })
    .catch(() => null);

export function carregarEstoque() {
  // a lista salva pelo painel vale; sem nenhuma salva ainda, vale a lista que a loja mandou
  // (public/estoque-inicial.json, nov/2026)
  pedido ??= lerLista("/api/estoque").then(async (salva) => {
    const ids = salva?.length ? salva : await lerLista("/estoque-inicial.json");
    return ids ? new Set(ids) : null;
  });
  return pedido;
}

/** null enquanto carrega ou se não houver lista. */
export function useEstoque() {
  const [estoque, setEstoque] = useState<Set<string> | null>(null);
  useEffect(() => {
    let vivo = true;
    carregarEstoque().then((s) => vivo && setEstoque(s));
    return () => {
      vivo = false;
    };
  }, []);
  return estoque;
}
