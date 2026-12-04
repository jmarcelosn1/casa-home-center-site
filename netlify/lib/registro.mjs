// O registro do painel: cada entrada, senha errada, bloqueio e mudança fica anotada com data, quem
// (o nome digitado ao entrar), cidade, aparelho e o endereço (IP) com o fim escondido. Guarda as
// últimas 300; o painel mostra em "Registro de atividades".
import { loja } from "./comum.mjs";

const MAXIMO = 300;

/** O IP com o fim escondido: dá para ver se é o mesmo lugar, sem guardar o endereço inteiro. */
export function ipEscondido(ip) {
  if (!ip) return "";
  if (ip.includes(".")) return ip.split(".").slice(0, 3).concat("x").join(".");
  return `${ip.split(":").slice(0, 3).join(":")}:…`;
}

/** "iPhone · Safari", "Android · Chrome", "Windows · Edge"… pelo navegador que fez o pedido. */
export function aparelho(ua = "") {
  const sistema = /iPhone/.test(ua)
    ? "iPhone"
    : /iPad/.test(ua)
      ? "iPad"
      : /Android/.test(ua)
        ? "Android"
        : /Windows/.test(ua)
          ? "Windows"
          : /Mac OS X/.test(ua)
            ? "Mac"
            : /Linux/.test(ua)
              ? "Linux"
              : "";
  const nav = /Edg\//.test(ua)
    ? "Edge"
    : /SamsungBrowser/.test(ua)
      ? "Samsung"
      : /OPR\//.test(ua)
        ? "Opera"
        : /Firefox|FxiOS/.test(ua)
          ? "Firefox"
          : /Chrome|CriOS/.test(ua)
            ? "Chrome"
            : /Safari/.test(ua)
              ? "Safari"
              : "";
  return [sistema, nav].filter(Boolean).join(" · ") || "desconhecido";
}

/** Quem está pedindo: o nome digitado no painel (cabeçalho x-quem), a cidade, o aparelho e o IP. */
export function quemPede(req, context) {
  let quem = "";
  try {
    quem = decodeURIComponent(req.headers.get("x-quem") ?? "");
  } catch {}
  quem = quem.replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 30);
  const geo = context.geo ?? {};
  return {
    quem: quem || null,
    lugar: [geo.city, geo.subdivision?.code, geo.country?.code].filter(Boolean).join(", ") || null,
    aparelho: aparelho(req.headers.get("user-agent") ?? ""),
    ip: ipEscondido(context.ip),
  };
}

/** Anota um acontecimento. Se não conseguir gravar, o painel continua funcionando. */
export async function anotar(pessoa, evento, detalhe = "") {
  try {
    const store = loja();
    const lista = (await store.get("registro", { type: "json" })) ?? [];
    lista.unshift({ quando: new Date().toISOString(), evento, detalhe, ...pessoa });
    await store.setJSON("registro", lista.slice(0, MAXIMO));
  } catch (e) {
    console.error("registro: não anotou", evento, e?.message);
  }
}

export async function lerRegistro() {
  return (await loja().get("registro", { type: "json" })) ?? [];
}
