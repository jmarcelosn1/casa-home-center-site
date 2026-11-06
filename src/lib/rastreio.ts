/*
  Google Analytics 4 e Meta Pixel, prontos para ligar. Nada carrega enquanto as variáveis
  estiverem vazias. Para ligar, crie um .env (veja .env.example) e rode o build de novo:
    VITE_GA_ID=G-XXXXXXXXXX
    VITE_META_PIXEL_ID=000000000000000
  O vite.config.ts libera os domínios do Google e da Meta na política de segurança só quando
  o ID correspondente existe.

  Eventos que o site envia:
    clique_whatsapp { origem }        → Meta: Contact
    busca { termo, resultados }        → Meta: Search
    ver_categoria { categoria }        → Meta: ViewContent
    gerar_lead { cidade, interesse }   → GA4: generate_lead · Meta: Lead
*/

type Dados = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean; version?: string };
  }
}

const GA_ID = import.meta.env.VITE_GA_ID as string | undefined;
const PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID as string | undefined;

const META: Record<string, string> = {
  clique_whatsapp: "Contact",
  busca: "Search",
  ver_categoria: "ViewContent",
  gerar_lead: "Lead",
};
const GA4: Record<string, string> = { gerar_lead: "generate_lead", busca: "search" };

function script(src: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

export function iniciarRastreio() {
  guardarOrigem();
  if (GA_ID && /^G-[A-Z0-9]+$/.test(GA_ID)) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // biome-ignore lint/complexity/noArguments: o gtag exige o objeto arguments
      window.dataLayer?.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);
    script(`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`);
  }
  if (PIXEL_ID && /^\d+$/.test(PIXEL_ID) && !window.fbq) {
    const fila: unknown[] = [];
    const fbq = ((...args: unknown[]) => {
      fila.push(args);
    }) as NonNullable<Window["fbq"]>;
    fbq.queue = fila;
    fbq.loaded = true;
    fbq.version = "2.0";
    window.fbq = fbq;
    fbq("init", PIXEL_ID);
    fbq("track", "PageView");
    script("https://connect.facebook.net/en_US/fbevents.js");
  }
}

export function rastrear(evento: string, dados: Dados = {}) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", GA4[evento] ?? evento, dados);
  const meta = META[evento];
  if (meta) window.fbq?.("track", meta, dados);
}

// Guarda de onde a pessoa veio (utm_* das campanhas) para mandar junto com o pedido de orçamento.
const CHAVES_UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"];

function guardarOrigem() {
  try {
    const p = new URLSearchParams(window.location.search);
    const utm: Record<string, string> = {};
    for (const k of CHAVES_UTM) {
      const v = p.get(k);
      if (v) utm[k] = v.slice(0, 120);
    }
    if (Object.keys(utm).length) sessionStorage.setItem("casa-origem", JSON.stringify(utm));
  } catch {
    // sem sessionStorage (aba privada bloqueada): segue sem a origem
  }
}

export function origemDaVisita(): Record<string, string> {
  try {
    return JSON.parse(sessionStorage.getItem("casa-origem") ?? "{}");
  } catch {
    return {};
  }
}
