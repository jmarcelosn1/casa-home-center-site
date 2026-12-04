// A porta do painel (Cloudflare Pages Function): todo pedido para /api/admin/* passa por aqui antes.
// - Só POST, só do próprio site (o navegador manda "Origin"), e nada grande demais.
// - Confere a senha (segredo ADMIN_SENHA do projeto) sem vazar pelo tempo de resposta.
// - Limite de rajada: no máximo 30 pedidos por minuto por endereço, contados na memória da função.
// - Trava contra quem tenta adivinhar: 5 senhas erradas do mesmo endereço (IP) bloqueiam esse endereço
//   por 15 minutos. A contagem fica no KV ESTOQUE ("falhas:<ip>") e some sozinha.
// - Se o Cloudflare Access estiver ligado na frente do painel, guarda o e-mail de quem entrou.
// Trocar a senha: npx wrangler pages secret put ADMIN_SENHA --project-name casa-home-center

const LIMITE = 5;
const BLOQUEIO_S = 15 * 60;
const MAX_BYTES = 200_000;
// o cadastro de peça leva as fotos (já reduzidas no painel), então pode ser maior
const MAX_BYTES_PECAS = 8_000_000;
const RAJADA_MAX = 30;
const RAJADA_MS = 60_000;

// A contagem de rajada fica na memória da função (cada servidor do Cloudflare tem a sua). O limitador
// próprio do Cloudflare não é aceito em projetos Pages; este segura rajadas, e a trava do KV (15 min
// depois de 5 senhas erradas) segura quem insiste devagar.
const rajadas = new Map();
function estourou(ip) {
  const agora = Date.now();
  const r = rajadas.get(ip);
  if (!r || agora - r.inicio > RAJADA_MS) {
    if (rajadas.size > 5000) rajadas.clear();
    rajadas.set(ip, { inicio: agora, n: 1 });
    return false;
  }
  r.n++;
  return r.n > RAJADA_MAX;
}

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

/** Compara a senha sem vazar pelo tempo de resposta. */
async function mesmaSenha(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  const u = new Uint8Array(x);
  const v = new Uint8Array(y);
  let dif = 0;
  for (let i = 0; i < u.length; i++) dif |= u[i] ^ v[i];
  return dif === 0;
}

export async function onRequest(context) {
  const { request, env } = context;
  if (request.method !== "POST") return json({ erro: "Método não permitido" }, 405, { allow: "POST" });
  if (!env.ESTOQUE || !env.ADMIN_SENHA) return json({ erro: "Painel não configurado" }, 503);

  // de outro site, não: quem chama o painel é a própria página do painel
  const origem = request.headers.get("origin");
  if (origem && origem !== new URL(request.url).origin) return json({ erro: "Origem não permitida" }, 403);
  const max = new URL(request.url).pathname.endsWith("/pecas") ? MAX_BYTES_PECAS : MAX_BYTES;
  if (Number(request.headers.get("content-length") ?? 0) > max)
    return json({ erro: "Pedido grande demais" }, 413);

  const ip = request.headers.get("cf-connecting-ip") ?? "local";
  // limite de rajada: no máximo 30 pedidos por minuto por endereço, com senha certa ou errada
  if (estourou(ip))
    return json({ erro: "Muitas tentativas seguidas. Espere 1 minuto e tente de novo." }, 429, {
      "retry-after": "60",
    });
  const chave = `falhas:${ip}`;
  // cacheTtl curto: o KV demora alguns segundos para espalhar a contagem; lendo com cache menor, a
  // trava pega mais rápido quem dispara muitas tentativas de uma vez
  const falhas = Number((await env.ESTOQUE.get(chave, { cacheTtl: 30 })) ?? 0);
  if (falhas >= LIMITE)
    return json({ erro: "Muitas senhas erradas. Tente de novo daqui a 15 minutos." }, 429, {
      "retry-after": String(BLOQUEIO_S),
    });

  if (!(await mesmaSenha(request.headers.get("x-senha") ?? "", env.ADMIN_SENHA))) {
    const restam = LIMITE - falhas - 1;
    // cada senha errada demora ~1 s para responder: adivinhar no atacado fica lento
    await new Promise((r) => setTimeout(r, 900 + Math.random() * 300));
    try {
      await env.ESTOQUE.put(chave, String(falhas + 1), { expirationTtl: BLOQUEIO_S });
    } catch {
      // sem conseguir anotar (limite do KV), a senha continua sendo recusada do mesmo jeito
    }
    return restam > 0
      ? json({ erro: `Senha incorreta. ${restam === 1 ? "Resta 1 tentativa" : `Restam ${restam} tentativas`}.`, restam }, 401)
      : json({ erro: "Senha incorreta. O painel ficou bloqueado por 15 minutos.", restam: 0 }, 429, {
          "retry-after": String(BLOQUEIO_S),
        });
  }
  if (falhas) await env.ESTOQUE.delete(chave);

  context.data.quem = request.headers.get("cf-access-authenticated-user-email") ?? null;
  context.data.pais = request.cf?.country ?? null;
  return context.next();
}
