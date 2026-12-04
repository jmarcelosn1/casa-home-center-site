// O estoque de pisos da loja (Cloudflare Pages Function, em /api/estoque), só para ler: a lista de
// códigos em estoque, para o site separar "Em estoque" de "Para pedido". É pública de propósito (o
// estoque aparece no próprio site).
// Gravar fica em /api/admin/estoque, atrás da senha e da trava de tentativas (functions/api/admin/).
// A lista fica no KV ligado como ESTOQUE (wrangler.toml).

const json = (dados, status = 200) =>
  new Response(JSON.stringify(dados), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });

export async function onRequestGet({ env }) {
  if (!env.ESTOQUE) return json({ erro: "Estoque não configurado" }, 503);
  const ids = (await env.ESTOQUE.get("ids", "json")) ?? [];
  return json({ ids, atualizado: await env.ESTOQUE.get("atualizado") });
}

// gravar por aqui não existe mais: quem tentar recebe 405
export const onRequestPost = () => json({ erro: "Método não permitido" }, 405);
