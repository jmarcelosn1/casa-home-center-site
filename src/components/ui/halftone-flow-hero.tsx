import * as React from "react";

/*
  Hero com o fundo "impresso" em retícula (halftone), adaptado do componente HalftoneFlowHero.
  Em vez do mármore líquido do original, o shader lê um vídeo quadro a quadro e desenha a luz de
  cada célula como um ponto na cor do próprio vídeo (ou na paleta, com videoColors="palette"):
  onde o vídeo é claro, o ponto cresce; sob o ponteiro, ele floresce.
  Por baixo dos pontos fica o próprio vídeo, escurecido, para a cena continuar reconhecível.
  Sem vídeo (ou antes dele carregar) o fundo volta ao fluxo original.

  Sobre o fundo: selo, título que entra palavra por palavra, uma barra de busca que digita
  sozinha os exemplos e mostra sugestões enquanto a pessoa escreve, atalhos e as ações.
*/

export type HalftonePalette = {
  /** Fundo do cartão, cor dos pontos, cor do ponto mais claro, texto. */
  ground: string;
  flow: string;
  hot: string;
  text: string;
};

export const HALFTONE_PALETTES = {
  casa: { ground: "#141416", flow: "#ffd404", hot: "#fff4c2", text: "#ffffff" },
  ember: { ground: "#110d0b", flow: "#d9521d", hot: "#ffb27c", text: "#fbf3ea" },
  cobalt: { ground: "#070a16", flow: "#3360f2", hot: "#a8c0ff", text: "#eef2ff" },
} satisfies Record<string, HalftonePalette>;

export type HalftonePaletteName = keyof typeof HALFTONE_PALETTES;

export type HalftoneSuggestion = {
  id: string;
  label: string;
  /** Linha pequena abaixo do nome (categoria, unidade). */
  detail?: string;
  /** Texto à direita (preço). */
  aside?: string;
  /** Marca a sugestão como oferta. */
  flag?: string;
};

export type HalftoneFlowHeroProps = {
  badge?: React.ReactNode;
  /** Título. *Asteriscos* destacam palavras; \n quebra a linha. */
  title?: string;
  description?: React.ReactNode;
  /** Exemplos que a barra de busca digita, um de cada vez. */
  prompts?: string[];
  searchLabel?: string;
  /** Nome acessível do campo de busca. */
  inputLabel?: string;
  /** Envio da busca (Enter ou botão), com o texto digitado ou o exemplo da vez. */
  onSubmit?: (value: string) => void;
  /** Sugestões para o texto digitado. Sem esta função, não abre lista. */
  getSuggestions?: (value: string) => { items: HalftoneSuggestion[]; total: number };
  onPick?: (item: HalftoneSuggestion) => void;
  /** Texto do rodapé da lista ("Ver os 12 resultados"). */
  seeAllLabel?: (value: string, total: number) => string;
  /** Texto quando nada combina. */
  emptyLabel?: (value: string) => React.ReactNode;
  /** Atalhos abaixo da barra. */
  chips?: { label: string; value: string }[];
  chipsLabel?: string;
  onChip?: (value: string) => void;
  /** Botões de ação abaixo da busca. */
  actions?: React.ReactNode;
  /** Linha de prova social no pé. */
  proof?: React.ReactNode;
  /** Vídeo do fundo (mp4) e a imagem do primeiro quadro. */
  videoSrc?: string;
  /** Vídeo para telas estreitas (até 767 px): o navegador escolhe pelo media da <source>. */
  videoSrcMobile?: string;
  poster?: string;
  palette?: HalftonePaletteName | HalftonePalette;
  /** Cor dos pontos sobre o vídeo: as cores originais dele ou a paleta (amarelo da marca). */
  videoColors?: "original" | "palette";
  /** Tamanho da célula da retícula em px CSS. */
  dotSize?: number;
  /** Altura mínima do palco. */
  minHeight?: string;
  className?: string;
  id?: string;
  /** Texto da busca controlado de fora. */
  value?: string;
  onValueChange?: (value: string) => void;
  /** Rótulo antes do exemplo que se digita ("Procure:"). */
  placeholderLabel?: string;
  /** Conteúdo logo abaixo da barra de busca (categorias, resultados). */
  belowSearch?: React.ReactNode;
  /** Botão extra dentro da barra, antes do "Buscar" (o microfone). */
  searchAddon?: React.ReactNode;
};

// #region helpers
export function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "").trim();
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = Number.parseInt(h.slice(0, 6), 16);
  if (Number.isNaN(n) || h.length < 6) return [0, 0, 0];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function backing(css: number, dpr: number): number {
  return Math.max(1, Math.round(css * Math.min(2, Math.max(1, dpr || 1))));
}

export function runs(line: string): { text: string; em: boolean }[] {
  return line
    .split("*")
    .map((text, i) => ({ text, em: i % 2 === 1 }))
    .filter((r) => r.text);
}

/**
 * A máquina de escrever como passo puro: dado o texto, quantos caracteres aparecem e se está
 * apagando, devolve a próxima contagem, a direção e quanto esperar.
 */
export function typeStep(
  text: string,
  shown: number,
  deleting: boolean,
): { shown: number; deleting: boolean; wait: number; next: boolean } {
  if (!deleting) {
    if (shown < text.length) return { shown: shown + 1, deleting: false, wait: 55, next: false };
    return { shown, deleting: true, wait: 1900, next: false };
  }
  if (shown > 0) return { shown: shown - 1, deleting: true, wait: 22, next: false };
  return { shown: 0, deleting: false, wait: 320, next: true };
}
// #endregion

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

const FRAG = [
  "precision highp float;",
  "uniform vec2 uRes;uniform float uTime;uniform vec2 uMouse;uniform float uHover;uniform float uIntro;uniform float uCell;",
  "uniform vec3 uGround;uniform vec3 uFlow;uniform vec3 uHot;",
  "uniform sampler2D uVid;uniform vec2 uVidRes;uniform float uHasVid;uniform float uOrig;",
  "float flow(vec2 p,float t){vec2 w=p*2.;for(int i=1;i<6;i++){float fi=float(i);",
  "w+=vec2(.85/fi*sin(fi*w.y*1.2+t*.42+fi*2.3),.7/fi*cos(fi*w.x*1.05-t*.31+fi*1.1));}",
  "float b=.5+.5*sin(w.x*2.6-w.y*1.7);return smoothstep(.15,1.,pow(b,2.2));}",
  // object-fit: cover do vídeo dentro do palco (origem do gl_FragCoord embaixo, do vídeo em cima)
  "vec2 cover(vec2 uv){float ca=uRes.x/uRes.y;float va=uVidRes.x/uVidRes.y;",
  "if(ca>va){uv.y=(uv.y-.5)*(va/ca)+.5;}else{uv.x=(uv.x-.5)*(ca/va)+.5;}return vec2(uv.x,1.-uv.y);}",
  "vec3 vid(vec2 frag){return texture2D(uVid,cover(frag/uRes)).rgb;}",
  "void main(){",
  "float a=.5236;mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a));",
  "vec2 px=R*gl_FragCoord.xy;vec2 cell=floor(px/uCell);vec2 cc=(cell+.5)*uCell;",
  "vec2 ccs=cc*R;", // v*R é a transposta: volta para a tela
  "vec2 cs=(ccs-.5*uRes)/uRes.y;",
  "float f=flow(cs*.9,uTime);",
  "vec3 v=uHasVid>.5?vid(ccs):vec3(0.);",
  "float L=dot(v,vec3(.299,.587,.114));",
  "float orig=uHasVid*uOrig;",
  // com as cores originais, o ponto só depende da luz do vídeo; na paleta, o fluxo também mexe nele
  "float I=uHasVid>.5?mix(smoothstep(.16,.92,L)*.92+f*.14,smoothstep(.04,.8,L),orig):f;",
  "float md=length(cs-uMouse);float glow=uHover*exp(-md*md*14.);I=clamp(I+glow*.5,0.,1.);",
  "I*=uIntro;",
  "float r=sqrt(I)*.56*uCell;float d=length(px-cc);",
  "float dotm=1.-smoothstep(r-1.,r+.6,d);",
  "vec3 bg=uHasVid>.5?vid(gl_FragCoord.xy):vec3(0.);",
  // antes da retícula entrar, o vídeo aparece como a foto do primeiro quadro, escurecida
  "vec3 colPal=mix(bg*.55+uGround*.45,uGround+bg*.2+uFlow*f*.05,uIntro);",
  "vec3 colOrig=mix(bg*.55+uGround*.45,bg*.34+uGround*.3,uIntro);",
  "vec3 inkPal=mix(uFlow,uHot,smoothstep(.72,1.,I)*.8);",
  // cada ponto leva a cor do próprio vídeo naquela célula, um pouco mais viva
  "vec3 inkOrig=min(v*1.22+.03+glow*.25,1.);",
  "vec3 col=mix(colPal,colOrig,orig);",
  "col=mix(col,mix(inkPal,inkOrig,orig),dotm*.92);",
  "vec2 uv=gl_FragCoord.xy/uRes;col*=mix(.55,1.,smoothstep(1.15,.3,length((uv-.5)*vec2(1.,1.3))));",
  "gl_FragColor=vec4(col,1.);}",
].join("");

const CSS = [
  // o vídeo ocupa a tela inteira: sem moldura nem cantos arredondados
  ".hfh-root{position:relative;width:100%;padding:0;background:var(--hfh-ground)}",
  ".hfh-root *{box-sizing:border-box}",
  ".hfh-card{position:relative;width:100%;min-height:inherit;overflow:hidden;isolation:isolate;border-radius:0;background:var(--hfh-ground);color:var(--hfh-text);",
  "display:flex}",
  ".hfh-video,.hfh-host,.hfh-canvas,.hfh-dim,.hfh-scrim,.hfh-fallback{position:absolute;inset:0;width:100%;height:100%}",
  ".hfh-video{object-fit:cover;display:block}",
  // o iPhone desenha um botão de play por cima do vídeo parado (Modo Pouca Energia): fica escondido
  ".hfh-video::-webkit-media-controls,.hfh-video::-webkit-media-controls-start-playback-button,.hfh-video::-webkit-media-controls-overlay-play-button{display:none!important;-webkit-appearance:none}",
  // o iPhone ainda mostra o play em alguns casos: com o vídeo bloqueado ele some e fica a foto da loja
  // (o pôster) de fundo; no primeiro toque o vídeo começa e volta a aparecer
  ".hfh-card{background-image:var(--hfh-poster);background-size:cover;background-position:center}",
  ".hfh-video.hfh-parado{visibility:hidden}",
  ".hfh-dim{background:color-mix(in oklab,var(--hfh-ground) 45%,transparent)}",
  // TESTE: vídeo puro, sem escurecer, halftone nem degradê por cima
  ".hfh-dim,.hfh-host,.hfh-scrim,.hfh-fallback{display:none}",
  ".hfh-canvas{display:block;opacity:0;transition:opacity .5s ease}",
  ".hfh-canvas.is-on{opacity:1}",
  ".hfh-fallback{background-image:radial-gradient(circle at center,color-mix(in oklab,var(--hfh-flow) 70%,transparent) 1.3px,transparent 1.6px);background-size:7px 7px;mix-blend-mode:screen;opacity:.35}",
  ".hfh-scrim{pointer-events:none;background:radial-gradient(70% 55% at 50% 48%,color-mix(in oklab,var(--hfh-ground) 78%,transparent),transparent 100%),linear-gradient(to bottom,color-mix(in oklab,var(--hfh-ground) 55%,transparent),transparent 22%,transparent 70%,color-mix(in oklab,var(--hfh-ground) 70%,transparent))}",
  ".hfh-inner{position:relative;z-index:1;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:calc(var(--header-h,64px) + 28px) 16px 40px;pointer-events:none}",
  ".hfh-inner>*{pointer-events:auto}",
  ".hfh-badge{display:inline-flex;align-items:center;gap:8px;min-height:30px;padding:4px 12px;border-radius:999px;font-size:12.5px;font-weight:600;letter-spacing:.02em;",
  "background:color-mix(in oklab,var(--hfh-ground) 55%,transparent);box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--hfh-text) 20%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}",
  ".hfh-h{margin:20px 0 0;max-width:15ch;font-weight:850;font-stretch:88%;font-size:clamp(40px,7.4vw,98px);line-height:.96;letter-spacing:-.03em;text-wrap:balance}",
  ".hfh-h em{font-style:normal;color:var(--hfh-flow)}",
  ".hfh-line{display:block}",
  // entrada em CSS puro: o texto pré-renderizado anima já na primeira pintura, sem esperar o JavaScript
  ".hfh-w{display:inline-block;animation:hfh-palavra 1s cubic-bezier(.16,1,.3,1) both}",
  "@keyframes hfh-palavra{from{opacity:0;filter:blur(12px);transform:translateY(.25em)}to{opacity:1;filter:none;transform:none}}",
  ".hfh-desc{margin:18px 0 0;max-width:40ch;font-size:clamp(16px,1.35vw,19px);line-height:1.5;color:color-mix(in oklab,var(--hfh-text) 82%,transparent);text-wrap:balance}",
  ".hfh-fade{animation:hfh-sobe 1s cubic-bezier(.16,1,.3,1) both}",
  "@keyframes hfh-sobe{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}",
  ".hfh-search{position:relative;z-index:3;width:min(620px,100%);margin-top:28px;text-align:left}",
  ".hfh-below{position:relative;z-index:2;width:min(1100px,100%);margin-top:14px}",
  // sombra suave atrás das categorias, para os nomes lerem bem sobre o vídeo
  '.hfh-below::before{content:"";position:absolute;z-index:-1;left:-6%;right:-6%;top:-26px;height:110px;pointer-events:none;background:radial-gradient(50% 50% at 50% 50%,rgba(0,0,0,.55),transparent 100%)}',
  // a barra de busca é branca e sólida: lê bem sobre qualquer parte do vídeo
  ".hfh-form{position:relative;isolation:isolate;display:flex;align-items:center;gap:6px;height:62px;padding:6px 6px 6px 18px;border-radius:18px;color:#18181a;",
  "background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 24px 50px -22px rgba(0,0,0,.75);transition:box-shadow .3s}",
  ".hfh-form:focus-within{box-shadow:0 0 0 3px color-mix(in oklab,var(--hfh-flow) 80%,transparent),0 24px 50px -22px rgba(0,0,0,.75)}",
  ".hfh-lupa{flex:none;color:#5c5d61}",
  ".hfh-field{position:relative;flex:1;min-width:0;height:100%}",
  ".hfh-input{position:absolute;inset:0;width:100%;border:0;outline:0;background:transparent;color:inherit;font:inherit;font-size:17px;padding:0 4px;caret-color:#18181a}",
  ".hfh-input::-webkit-search-cancel-button{display:none}",
  ".hfh-ph{position:absolute;inset:0;display:flex;align-items:center;padding:0 4px;font-size:17px;color:#6b6c70;pointer-events:none;white-space:nowrap;overflow:hidden}",
  ".hfh-ph b{font-weight:650;color:#18181a;margin-right:.35em}",
  ".hfh-caret{display:inline-block;width:2px;height:1.1em;margin-left:2px;background:#18181a;animation:hfh-blink 1s steps(1) infinite}",
  ".hfh-go{flex:none;display:inline-flex;align-items:center;gap:8px;height:100%;padding:0 22px;border:0;border-radius:10px;cursor:pointer;font:inherit;font-size:15px;font-weight:750;letter-spacing:.01em;",
  "color:#141416;background:linear-gradient(180deg,rgba(255,232,110,.95),rgba(255,206,0,.88));box-shadow:inset 0 1px 0 rgba(255,255,255,.7),inset 0 -1px 0 rgba(0,0,0,.1),0 6px 18px -8px rgba(255,212,4,.7);backdrop-filter:blur(12px) saturate(1.6);-webkit-backdrop-filter:blur(12px) saturate(1.6);transition:transform .25s cubic-bezier(.3,1.5,.5,1),filter .2s}",
  ".hfh-go:hover{filter:brightness(1.05)}",
  ".hfh-go:active{transform:scale(.96)}",
  ".hfh-go:focus-visible{outline:3px solid #141416;outline-offset:2px}",
  ".hfh-list{position:absolute;left:0;right:0;top:calc(100% + 8px);z-index:5;margin:0;padding:6px;list-style:none;border-radius:14px;background:#fff;color:#1b1b1d;",
  "box-shadow:0 0 0 1px rgba(0,0,0,.08),0 30px 60px -20px rgba(0,0,0,.6);max-height:min(420px,60svh);overflow:auto;overscroll-behavior:contain}",
  ".hfh-opt{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:9px;cursor:pointer}",
  ".hfh-opt[aria-selected=true]{background:#f3f1ec}",
  ".hfh-opt-txt{flex:1;min-width:0}",
  ".hfh-opt-nome{display:block;font-size:15px;font-weight:600;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".hfh-opt-nome mark{background:none;color:inherit;text-decoration:underline;text-decoration-color:var(--hfh-flow);text-decoration-thickness:3px;text-underline-offset:2px}",
  ".hfh-opt-det{display:block;font-size:12.5px;color:#6b6c70}",
  ".hfh-opt-preco{flex:none;font-size:14px;font-weight:750;font-variant-numeric:tabular-nums}",
  ".hfh-opt-flag{display:inline-block;margin-left:6px;padding:1px 6px;border-radius:4px;background:var(--hfh-flow);font-size:10.5px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;vertical-align:1px}",
  ".hfh-all{display:block;width:100%;margin-top:4px;padding:11px 12px;border:0;border-top:1px solid #ecebe7;border-radius:0 0 9px 9px;background:none;text-align:left;font:inherit;font-size:14px;font-weight:700;cursor:pointer}",
  ".hfh-all[aria-selected=true],.hfh-all:hover{background:#f3f1ec}",
  ".hfh-empty{padding:12px;font-size:14px;line-height:1.45;color:#4a4b4f}",
  ".hfh-chips{display:flex;align-items:center;gap:8px;margin-top:14px;max-width:min(620px,100%);overflow-x:auto;scrollbar-width:none;padding:2px}",
  ".hfh-chips::-webkit-scrollbar{display:none}",
  ".hfh-chips span{flex:none;font-size:13px;color:color-mix(in oklab,var(--hfh-text) 70%,transparent)}",
  ".hfh-chip{flex:none;height:32px;padding:0 13px;border-radius:999px;border:0;cursor:pointer;font:inherit;font-size:13.5px;font-weight:600;color:var(--hfh-text);",
  "background:color-mix(in oklab,var(--hfh-ground) 55%,transparent);box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--hfh-text) 24%,transparent);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);transition:background-color .2s,color .2s}",
  ".hfh-chip:hover{background:var(--hfh-text);color:var(--hfh-ground)}",
  ".hfh-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:26px}",
  ".hfh-proof{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px 14px;margin-top:22px;font-size:13.5px;color:color-mix(in oklab,var(--hfh-text) 75%,transparent)}",
  "@keyframes hfh-blink{50%{opacity:0}}",
  "@media (min-width:640px){.hfh-chips{flex-wrap:wrap;justify-content:center;overflow:visible}}",
  "@media (max-width:560px){.hfh-go{padding:0 16px}.hfh-form{height:56px;padding-left:14px}.hfh-input,.hfh-ph{font-size:16px}.hfh-ph b{display:none}}",
  "@media (prefers-reduced-motion:reduce){.hfh-caret{animation:none}.hfh-w,.hfh-fade{animation:none}.hfh-canvas,.hfh-go{transition:none}}",
].join("");

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn("halftone-flow-hero:", gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

/** Sublinha no nome os trechos que a pessoa digitou (sem diferença de acento e maiúscula). */
function marca(texto: string, busca: string): React.ReactNode {
  const tira = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const termos = tira(busca)
    .split(/\s+/)
    .filter((t) => t.length > 1);
  if (!termos.length) return texto;
  const base = tira(texto);
  const marcado = new Array<boolean>(texto.length).fill(false);
  for (const t of termos) {
    let i = base.indexOf(t);
    while (i >= 0) {
      for (let k = i; k < i + t.length; k++) marcado[k] = true;
      i = base.indexOf(t, i + t.length);
    }
  }
  const partes: React.ReactNode[] = [];
  let ini = 0;
  for (let i = 1; i <= texto.length; i++) {
    if (i === texto.length || marcado[i] !== marcado[ini]) {
      const pedaco = texto.slice(ini, i);
      partes.push(marcado[ini] ? <mark key={ini}>{pedaco}</mark> : pedaco);
      ini = i;
    }
  }
  return partes;
}

const DEFAULT_PROMPTS = ["porcelanato 60x60", "tinta acrílica 18 litros", "torneira gourmet"];

export default function HalftoneFlowHero({
  badge,
  title = "Tudo para *construir*",
  description,
  prompts = DEFAULT_PROMPTS,
  searchLabel = "Buscar",
  inputLabel = "Buscar produtos",
  onSubmit,
  getSuggestions,
  onPick,
  seeAllLabel = (v, n) => `Ver ${n === 1 ? "o resultado" : `os ${n} resultados`} para “${v}”`,
  emptyLabel = (v) => `Nada encontrado para “${v}”.`,
  chips = [],
  chipsLabel = "Mais procurados:",
  onChip,
  actions,
  proof,
  videoSrc,
  videoSrcMobile,
  poster,
  palette = "casa",
  videoColors = "original",
  dotSize = 6,
  minHeight = "100svh",
  className,
  id,
  value: valueProp,
  onValueChange,
  placeholderLabel = "Procure:",
  belowSearch,
  searchAddon,
}: HalftoneFlowHeroProps) {
  const root = React.useRef<HTMLElement | null>(null);
  const host = React.useRef<HTMLDivElement | null>(null);
  const video = React.useRef<HTMLVideoElement | null>(null);
  const [ready, setReady] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  // o texto da busca pode ser controlado de fora (value + onValueChange) ou ficar aqui dentro
  const [valueLocal, setValueLocal] = React.useState("");
  const value = valueProp ?? valueLocal;
  const setValue = (v: string) => {
    if (valueProp === undefined) setValueLocal(v);
    onValueChange?.(v);
  };
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(-1);
  const [typed, setTyped] = React.useState({ i: 0, shown: 0 });
  const listId = React.useId();
  const pal = typeof palette === "string" ? HALFTONE_PALETTES[palette] || HALFTONE_PALETTES.casa : palette;
  const live = React.useRef({ pal, dotSize, videoColors });
  live.current = { pal, dotSize, videoColors };

  // O exemplo da busca se digita sozinho, espera, apaga e passa para o próximo.
  React.useEffect(() => {
    if (!prompts.length) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) {
      setTyped({ i: 0, shown: prompts[0].length });
      return;
    }
    let i = 0;
    let shown = 0;
    let deleting = false;
    let id = 0;
    const tick = () => {
      const s = typeStep(prompts[i], shown, deleting);
      shown = s.shown;
      deleting = s.deleting;
      if (s.next) i = (i + 1) % prompts.length;
      setTyped({ i, shown });
      id = window.setTimeout(tick, s.wait);
    };
    id = window.setTimeout(tick, 1100);
    return () => window.clearTimeout(id);
  }, [prompts]);

  React.useEffect(() => {
    const el = root.current;
    const holder = host.current;
    const vid = video.current;
    if (!el || !holder) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    /*
      O vídeo roda também na economia de bateria. No Android ela liga o "menos movimento" (que antes
      pausava o vídeo); no iPhone o Modo Pouca Energia bloqueia o play automático, e aí o vídeo começa
      no primeiro toque da pessoa na tela.
    */
    const GESTOS = ["pointerdown", "touchend", "click", "keydown"] as const;
    const noToque = () => {
      if (vid?.paused && !document.hidden) vid.play().catch(() => {});
    };
    // vídeo rodando: aparece; bloqueado pelo aparelho: some (e com ele o botão de play do iPhone)
    const mostrarVideo = () => vid?.classList.remove("hfh-parado");
    vid?.addEventListener("playing", mostrarVideo);
    let esperandoToque = false;
    const tocar = () => {
      if (!vid?.paused) return;
      vid.play().catch(() => {
        vid.classList.add("hfh-parado");
        if (esperandoToque) return;
        esperandoToque = true;
        for (const g of GESTOS) document.addEventListener(g, noToque, { once: true, passive: true });
      });
    };
    const soltarToque = () => {
      for (const g of GESTOS) document.removeEventListener(g, noToque);
      vid?.removeEventListener("playing", mostrarVideo);
    };
    // Um canvas novo por montagem: um contexto perdido na desmontagem não volta (StrictMode remonta).
    const cv = document.createElement("canvas");
    cv.className = "hfh-canvas";
    holder.appendChild(cv);
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    const vs = gl && compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = gl && compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const prog = gl?.createProgram();
    if (!gl || !vs || !fs || !prog) {
      cv.remove();
      setFailed(true);
      setReady(true);
      tocar();
      return soltarToque;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const U = {
      res: u("uRes"),
      time: u("uTime"),
      mouse: u("uMouse"),
      hover: u("uHover"),
      intro: u("uIntro"),
      cell: u("uCell"),
      ground: u("uGround"),
      flow: u("uFlow"),
      hot: u("uHot"),
      vid: u("uVid"),
      vidRes: u("uVidRes"),
      hasVid: u("uHasVid"),
      orig: u("uOrig"),
    };

    // A textura do vídeo: sem mipmap e presa na borda, como pede um tamanho que não é potência de 2.
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(U.vid, 0);
    const media = { has: false, w: 16, h: 9, lastTime: -1 };
    let introStart = 0;
    const firstFrame = () => {
      if (introStart) return;
      introStart = performance.now();
      cv.classList.add("is-on");
    };
    const upload = (src: TexImageSource, w: number, h: number) => {
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
        media.has = true;
        media.w = w;
        media.h = h;
        firstFrame();
      } catch {
        // quadro ainda indisponível: tenta de novo no próximo
      }
    };
    const pullVideo = () => {
      if (!vid || vid.readyState < 2 || !vid.videoWidth) return;
      if (vid.currentTime === media.lastTime && media.has) return;
      media.lastTime = vid.currentTime;
      upload(vid, vid.videoWidth, vid.videoHeight);
    };
    let posterImg: HTMLImageElement | null = null;
    if (poster) {
      posterImg = new Image();
      posterImg.decoding = "async";
      posterImg.onload = () => {
        if (!media.has && posterImg) upload(posterImg, posterImg.naturalWidth, posterImg.naturalHeight);
      };
      posterImg.src = poster;
    }
    if (!videoSrc && !poster) firstFrame();
    // sem nada para mostrar em 1,2 s, o fluxo original entra sozinho
    const fallbackTimer = window.setTimeout(firstFrame, 1200);

    // Medidas lidas só no início e na mudança de tamanho; o laço só lê números.
    const size = { w: 1, h: 1, left: 0, top: 0, dpr: 1 };
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, hover: 0, thover: 0 };
    let raf = 0;
    let running = false;
    let onScreen = true;
    let t = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const L = live.current;
      if (!reduce.matches) t += dt;
      pullVideo();
      const intro = !introStart
        ? 0
        : reduce.matches
          ? 1
          : Math.min(1, Math.max(0, (now - introStart - 300) / 1600));
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;
      pointer.hover += (pointer.thover - pointer.hover) * 0.06;
      const g = hexToRgb(L.pal.ground);
      const f = hexToRgb(L.pal.flow);
      const h = hexToRgb(L.pal.hot);
      gl.uniform2f(U.res, cv.width, cv.height);
      gl.uniform1f(U.time, t + 4);
      gl.uniform2f(U.mouse, pointer.x, pointer.y);
      gl.uniform1f(U.hover, reduce.matches ? 0 : pointer.hover);
      gl.uniform1f(U.intro, 1 - (1 - intro) ** 3);
      gl.uniform1f(U.cell, Math.max(3, L.dotSize) * size.dpr);
      gl.uniform3f(U.ground, g[0], g[1], g[2]);
      gl.uniform3f(U.flow, f[0], f[1], f[2]);
      gl.uniform3f(U.hot, h[0], h[1], h[2]);
      gl.uniform2f(U.vidRes, media.w, media.h);
      gl.uniform1f(U.hasVid, media.has ? 1 : 0);
      gl.uniform1f(U.orig, L.videoColors === "original" ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const measure = () => {
      const r = cv.getBoundingClientRect();
      size.w = r.width;
      size.h = r.height;
      size.left = r.left;
      size.top = r.top;
      // no celular a retícula pede menos pixels: 1,5× já fica nítido
      const teto = r.width < 768 ? 1.5 : 2;
      size.dpr = Math.min(teto, Math.max(1, window.devicePixelRatio || 1));
      cv.width = Math.max(1, Math.round(r.width * size.dpr));
      cv.height = Math.max(1, Math.round(r.height * size.dpr));
      gl.viewport(0, 0, cv.width, cv.height);
      if (!running) draw(performance.now());
    };
    const loop = (now: number) => {
      draw(now);
      raf = running ? requestAnimationFrame(loop) : 0;
    };
    const sync = () => {
      const want = onScreen && !document.hidden;
      const animate = want && !reduce.matches;
      // o vídeo segue a tela (aparece e some), não o "menos movimento": só a retícula para
      if (vid) {
        if (want) tocar();
        else if (!vid.paused) vid.pause();
      }
      if (animate && !running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(loop);
      } else if (!animate && running) {
        running = false;
        cancelAnimationFrame(raf);
        draw(performance.now());
      }
    };
    // Com "menos movimento", um quadro parado quando o pôster chega.
    const still = window.setInterval(() => {
      if (!running) draw(performance.now());
    }, 400);

    // O ponteiro é lido no cartão inteiro (o texto fica por cima do canvas).
    const card = holder.parentElement || holder;
    const onEnter = () => {
      const r = cv.getBoundingClientRect();
      size.left = r.left;
      size.top = r.top;
      pointer.thover = 1;
    };
    // Perto da busca (barra e categorias) a luz do ponteiro apaga, para não brigar com o texto.
    const MARGEM_BUSCA = 60;
    const pertoDaBusca = (x: number, y: number) =>
      [el.querySelector(".hfh-search"), el.querySelector(".hfh-below")].some((alvo) => {
        if (!alvo) return false;
        const r = alvo.getBoundingClientRect();
        return (
          x > r.left - MARGEM_BUSCA &&
          x < r.right + MARGEM_BUSCA &&
          y > r.top - MARGEM_BUSCA &&
          y < r.bottom + MARGEM_BUSCA
        );
      });
    const onMove = (e: PointerEvent) => {
      if (size.h <= 0 || e.pointerType === "touch") return;
      pointer.tx = (e.clientX - size.left - size.w / 2) / size.h;
      pointer.ty = (size.h / 2 - (e.clientY - size.top)) / size.h;
      pointer.thover = pertoDaBusca(e.clientX, e.clientY) ? 0 : 1;
    };
    const onLeave = () => {
      pointer.thover = 0;
    };

    const ro = new ResizeObserver(measure);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);
    card.addEventListener("pointerenter", onEnter);
    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerleave", onLeave);
    measure();
    sync();
    setReady(true);

    return () => {
      soltarToque();
      running = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(fallbackTimer);
      window.clearInterval(still);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", sync);
      card.removeEventListener("pointerenter", onEnter);
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerleave", onLeave);
      if (posterImg) posterImg.onload = null;
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      cv.remove();
    };
  }, [poster, videoSrc]);

  const current = prompts.length ? prompts[typed.i % prompts.length] : "";
  const q = value.trim();
  const result = getSuggestions && q.length >= 2 ? getSuggestions(q) : null;
  const items = result?.items ?? [];
  const showList = open && !!result;
  const optionCount = items.length + (result && result.total > 0 ? 1 : 0);

  const submit = (text: string) => {
    setOpen(false);
    setActive(-1);
    onSubmit?.(text);
  };
  const pick = (item: HalftoneSuggestion) => {
    setOpen(false);
    setActive(-1);
    onPick?.(item);
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showList || !optionCount) {
      if (e.key === "Escape") setOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % optionCount);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a <= 0 ? optionCount - 1 : a - 1));
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      if (active < items.length) pick(items[active]);
      else submit(q);
    }
  };

  const lines = title.split("\n");
  let word = 0;
  return (
    <section
      ref={root}
      id={id}
      className={`hfh-root${ready ? " hfh-in" : ""}${className ? ` ${className}` : ""}`}
      style={
        {
          minHeight,
          "--hfh-ground": pal.ground,
          "--hfh-flow": pal.flow,
          "--hfh-hot": pal.hot,
          "--hfh-text": pal.text,
        } as React.CSSProperties
      }
    >
      <style>{CSS}</style>
      <div
        className="hfh-card"
        style={
          {
            minHeight,
            "--hfh-poster": poster ? `url(${poster})` : undefined,
          } as React.CSSProperties
        }
      >
        {videoSrc ? (
          <video
            ref={video}
            className="hfh-video"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster={poster}
            aria-hidden="true"
            tabIndex={-1}
          >
            {videoSrcMobile ? (
              <source src={videoSrcMobile} media="(max-width: 767px)" type="video/mp4" />
            ) : null}
            <source src={videoSrc} type="video/mp4" />
          </video>
        ) : null}
        <div className="hfh-dim" aria-hidden="true" />
        {failed ? <div className="hfh-fallback" aria-hidden="true" /> : null}
        <div ref={host} className="hfh-host" aria-hidden="true" />
        <div className="hfh-scrim" aria-hidden="true" />
        <div className="hfh-inner">
          {badge ? (
            <span className="hfh-badge hfh-fade" style={{ animationDelay: ".15s" }}>
              {badge}
            </span>
          ) : null}
          <h1 className="hfh-h">
            {lines.map((line, i) => (
              <span className="hfh-line" key={line}>
                {runs(line).map((r, j) => {
                  const parts = r.text.split(/(\s+)/);
                  const out = parts.map((part, k) => {
                    if (/^\s+$/.test(part) || !part) return part;
                    const d = 0.25 + word++ * 0.07;
                    return (
                      // biome-ignore lint/suspicious/noArrayIndexKey: palavras do título são fixas
                      <span className="hfh-w" key={`${i}-${j}-${k}`} style={{ animationDelay: `${d}s` }}>
                        {part}
                      </span>
                    );
                  });
                  // biome-ignore lint/suspicious/noArrayIndexKey: trechos do título são fixos
                  return r.em ? <em key={j}>{out}</em> : <React.Fragment key={j}>{out}</React.Fragment>;
                })}
              </span>
            ))}
          </h1>
          {description ? (
            <p className="hfh-desc hfh-fade" style={{ animationDelay: ".7s" }}>
              {description}
            </p>
          ) : null}
          <div className="hfh-search hfh-fade" style={{ animationDelay: ".85s" }}>
            <form
              className="hfh-form"
              onSubmit={(e) => {
                e.preventDefault();
                submit(q || current);
              }}
            >
              <svg
                className="hfh-lupa"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2" />
                <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <label className="hfh-field">
                <input
                  className="hfh-input"
                  type="search"
                  value={value}
                  enterKeyHint="search"
                  role="combobox"
                  aria-expanded={showList}
                  aria-controls={listId}
                  aria-autocomplete="list"
                  aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
                  onChange={(e) => {
                    setValue(e.target.value);
                    setOpen(true);
                    setActive(-1);
                  }}
                  onFocus={() => setOpen(true)}
                  onBlur={() => window.setTimeout(() => setOpen(false), 120)}
                  onKeyDown={onKeyDown}
                  aria-label={inputLabel}
                  autoComplete="off"
                  spellCheck={false}
                />
                {!value ? (
                  <span className="hfh-ph" aria-hidden="true">
                    <b>{placeholderLabel}</b>
                    {current.slice(0, typed.shown)}
                    <span className="hfh-caret" />
                  </span>
                ) : null}
              </label>
              {searchAddon}
              <button type="submit" className="hfh-go">
                <span>{searchLabel}</span>
              </button>
            </form>
            {showList ? (
              <ul className="hfh-list" id={listId} role="listbox" aria-label="Sugestões">
                {items.map((item, i) => (
                  <li
                    key={item.id}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={active === i}
                    className="hfh-opt"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pick(item)}
                  >
                    <span className="hfh-opt-txt">
                      <span className="hfh-opt-nome">{marca(item.label, q)}</span>
                      {item.detail ? (
                        <span className="hfh-opt-det">
                          {item.detail}
                          {item.flag ? <span className="hfh-opt-flag">{item.flag}</span> : null}
                        </span>
                      ) : null}
                    </span>
                    {item.aside ? <span className="hfh-opt-preco">{item.aside}</span> : null}
                  </li>
                ))}
                {result && result.total > 0 ? (
                  <li
                    id={`${listId}-${items.length}`}
                    role="option"
                    aria-selected={active === items.length}
                    className="hfh-all"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => submit(q)}
                  >
                    {seeAllLabel(q, result.total)}
                  </li>
                ) : (
                  <li className="hfh-empty" role="presentation" onMouseDown={(e) => e.preventDefault()}>
                    {emptyLabel(q)}
                  </li>
                )}
              </ul>
            ) : null}
          </div>
          {belowSearch ? (
            <div className="hfh-below hfh-fade" style={{ animationDelay: ".95s" }}>
              {belowSearch}
            </div>
          ) : null}
          {chips.length ? (
            <div className="hfh-chips hfh-fade" style={{ animationDelay: ".95s" }}>
              <span>{chipsLabel}</span>
              {chips.map((c) => (
                <button key={c.value} type="button" className="hfh-chip" onClick={() => onChip?.(c.value)}>
                  {c.label}
                </button>
              ))}
            </div>
          ) : null}
          {actions ? (
            <div className="hfh-actions hfh-fade" style={{ animationDelay: "1.05s" }}>
              {actions}
            </div>
          ) : null}
          {proof ? (
            <div className="hfh-proof hfh-fade" style={{ animationDelay: "1.15s" }}>
              {proof}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
