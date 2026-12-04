// O que todas as funções da Netlify dividem: onde os dados ficam e o jeito de responder.
//
// Tudo fica no Netlify Blobs, numa "loja" só (getStore "loja"), com gravação imediata (consistency
// "strong": quem lê logo depois já vê o que foi gravado, o que importa para a trava de senha):
//   "estoque"              { ids, atualizado }: as peças em estoque (o site lê em /api/estoque)
//   "historico"            os últimos salvamentos, cada um com a lista de antes (para desfazer)
//   "pecas"                as peças que a loja cadastrou pelo painel (o site lê em /api/pecas)
//   "foto/<id>/<qual>"     as fotos dessas peças (mini, grande, ambiente)
//   "lojas"                o aviso "Aberta / Fechada" de cada loja no site (o site lê em /api/lojas)
//   "falhas/<ip>"          { n, ultima }: senhas erradas de um endereço (trava de 15 minutos)
//   "registro"             o registro do painel: quem entrou, senhas erradas, bloqueios e mudanças
// Este arquivo fica fora de netlify/functions, então não vira rota: só é importado pelas funções.
import { getStore } from "@netlify/blobs";

export const loja = () => getStore({ name: "loja", consistency: "strong" });

export const json = (dados, status = 200, extra = {}) =>
  new Response(JSON.stringify(dados), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      ...extra,
    },
  });

export const naoPermitido = (permitido) =>
  json({ erro: "Método não permitido" }, 405, { allow: permitido });
