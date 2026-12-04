// A porta do painel: todo pedido para /api/admin/* passa por aqui antes da ação.
// - Só POST, só do próprio site (o navegador manda "Origin"), e nada grande demais.
// - Limite de rajada: no máximo 30 pedidos por minuto por endereço. A Netlify segura isso na frente
//   (rateLimit em netlify/functions/admin.mjs); a contagem aqui na memória é a segunda linha.
// - Só aceita o pedido que a própria página do painel faz: com "Origin" do site (sem ela, recusa),
//   "Sec-Fetch-Site: same-origin" quando o navegador manda, e corpo em JSON. Um formulário ou script
//   de outro site não passa.
// - Trava contra quem tenta adivinhar: 5 senhas erradas do mesmo endereço (IP) bloqueiam esse endereço
//   por 15 minutos ("falhas/<ip>" no Blobs, que grava na hora: a trava pega já na quinta).
// - Trava geral, contra quem troca de endereço para continuar tentando: 20 senhas erradas no total
//   (somando todos os endereços) em 1 hora travam o painel para todo mundo até essa hora passar
//   ("falhas/todas"). A loja vê no registro.
// - Confere a senha (variável ADMIN_SENHA do site na Netlify) sem vazar pelo tempo de resposta.
// - Cada senha errada, bloqueio e entrada vai para o registro do painel (registro.mjs).
// Trocar a senha: no painel da Netlify, Site configuration → Environment variables → ADMIN_SENHA.
import { json, loja, naoPermitido } from "./comum.mjs";
import { anotar, quemPede } from "./registro.mjs";

const LIMITE = 5;
const BLOQUEIO_MS = 15 * 60 * 1000;
const MAX_BYTES = 200_000;
// o cadastro de peça leva as fotos (já reduzidas no painel), então pode ser maior
const MAX_BYTES_PECAS = 8_000_000;
const RAJADA_MAX = 30;
const RAJADA_MS = 60_000;
const LIMITE_GERAL = 20;
const JANELA_GERAL_MS = 60 * 60 * 1000;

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

/**
  Confere o pedido. Devolve uma Response (recusado) ou, se passou, quem está pedindo (para o registro
  e o histórico).
*/
export async function porta(req, context, acao) {
  if (req.method !== "POST") return naoPermitido("POST");
  const senhaCerta = process.env.ADMIN_SENHA;
  if (!senhaCerta) return json({ erro: "Painel não configurado (falta a ADMIN_SENHA)" }, 503);

  // de outro site, não: quem chama o painel é a própria página do painel
  const origem = req.headers.get("origin");
  if (origem !== new URL(req.url).origin) return json({ erro: "Origem não permitida" }, 403);
  const sitio = req.headers.get("sec-fetch-site");
  if (sitio && sitio !== "same-origin") return json({ erro: "Origem não permitida" }, 403);
  if (!(req.headers.get("content-type") ?? "").startsWith("application/json"))
    return json({ erro: "Pedido inválido" }, 415);
  const max = acao === "pecas" ? MAX_BYTES_PECAS : MAX_BYTES;
  if (Number(req.headers.get("content-length") ?? 0) > max) return json({ erro: "Pedido grande demais" }, 413);

  const ip = context.ip || "local";
  if (estourou(ip))
    return json({ erro: "Muitas tentativas seguidas. Espere 1 minuto e tente de novo." }, 429, {
      "retry-after": "60",
    });

  const store = loja();
  const chave = `falhas/${ip}`;
  const reg = await store.get(chave, { type: "json" });
  const agora = Date.now();
  // a trava vale 15 minutos depois da última senha errada; passado isso, a conta zera
  const falhas = reg && agora - reg.ultima < BLOQUEIO_MS ? reg.n : 0;
  if (falhas >= LIMITE) {
    const minutos = Math.max(1, Math.ceil((reg.ultima + BLOQUEIO_MS - agora) / 60_000));
    return json({ erro: `Muitas senhas erradas. Tente de novo daqui a ${minutos} min.` }, 429, {
      "retry-after": String(minutos * 60),
    });
  }

  const geral = await store.get("falhas/todas", { type: "json" });
  const errosGerais = geral && agora - geral.inicio < JANELA_GERAL_MS ? geral.n : 0;
  if (errosGerais >= LIMITE_GERAL) {
    const minutos = Math.max(1, Math.ceil((geral.inicio + JANELA_GERAL_MS - agora) / 60_000));
    return json({ erro: `Painel travado por segurança (muitas senhas erradas). Tente daqui a ${minutos} min.` }, 429, {
      "retry-after": String(minutos * 60),
    });
  }

  const pessoa = quemPede(req, context);
  if (!(await mesmaSenha(req.headers.get("x-senha") ?? "", senhaCerta))) {
    const n = falhas + 1;
    const restam = LIMITE - n;
    // cada senha errada demora ~1 s para responder: adivinhar no atacado fica lento
    await Promise.all([
      new Promise((r) => setTimeout(r, 900 + Math.random() * 300)),
      store.setJSON(chave, { n, ultima: agora }).catch(() => {}),
      store
        .setJSON("falhas/todas", { n: errosGerais + 1, inicio: errosGerais ? geral.inicio : agora })
        .catch(() => {}),
      anotar(pessoa, restam > 0 ? "senha errada" : "bloqueado", `${n}ª senha errada seguida`),
      errosGerais + 1 === LIMITE_GERAL
        ? anotar(pessoa, "travado", `${LIMITE_GERAL} senhas erradas em 1 hora: painel travado para todos`)
        : null,
    ]);
    return restam > 0
      ? json(
          { erro: `Senha incorreta. ${restam === 1 ? "Resta 1 tentativa" : `Restam ${restam} tentativas`}.`, restam },
          401,
        )
      : json({ erro: "Senha incorreta. O painel ficou bloqueado por 15 minutos.", restam: 0 }, 429, {
          "retry-after": String(BLOQUEIO_MS / 1000),
        });
  }
  if (reg) await store.delete(chave);
  return pessoa;
}
