import { useEffect, useId, useRef } from "react";
import type { AcabamentoId, EstiloId, LocalId, MaterialId, Referencia } from "@/data/pisos";
import { CENAS } from "./Cenas";

/*
  Ambiente do simulador de piso e do provador de cores. A parede e os móveis de cada cômodo estão em
  Cenas.tsx; o piso é outro SVG deitado em perspectiva pelo CSS (rotateX de 90° com o olho acima
  dele), desenhado em centímetros: 630 cm de largura por 225 de fundo.

  O que deixa o piso com cara de piso:
  - textura de filtros de ruído do próprio SVG, sem foto: fibra ondulada na madeira, veios grossos e
    finos no mármore, manchas e pó no cimento, grãos e poros na pedra;
  - cada peça (ou régua) com um tom um pouco diferente, como sai da fábrica;
  - rejunte rebaixado (linha escura com o filete de luz da borda da peça);
  - luz: sombra junto da parede e nos cantos, a claridade da janela no chão e, conforme o acabamento,
    o reflexo da parede, da janela e dos móveis (nítido no polido, borrado no acetinado, nenhum no
    natural e no granilhado).
  Tudo é medido em cqw (largura do quadro) para a perspectiva ficar igual no celular e no computador.
*/
type Props = {
  local: LocalId;
  estilo: EstiloId;
  referencia: Referencia;
  acabamento: AcabamentoId;
  formato: string;
  material: MaterialId;
  /** Cor da tinta da parede; sem ela, cada cômodo usa a sua. */
  parede?: string;
  /**
   * O que o quadro destaca. "piso" (simulador de pisos) mostra o chão inteiro; "parede" (provador de
   * tinta) corta o chão logo abaixo dos móveis e a parede ocupa quase dois terços da imagem.
   */
  foco?: "piso" | "parede";
  rotulo: string;
};

/** Altura do quadro (em cqw) em cada enquadramento; a cena inteira tem 68,75. */
const ALTURA = { piso: 68.75, parede: 47 };

const LARGURA = 630;
const FUNDO = 225;
/** Tamanho da textura do piso em pixels (mesma proporção de 630 × 225 cm). */
const TEX_L = 2016;
const TEX_A = 720;

/*
  Perspectiva do piso, em cqw (largura do quadro = 100): o olho fica OLHO acima da linha do rodapé,
  a DIST do quadro, olhando reto para a parede. O chão visível é um retângulo de PLANO_L de largura
  (de PLANO_ESQ até PLANO_ESQ + PLANO_L) por PLANO_F de fundo, e o quadro mostra ALT_PISO de altura
  de piso. Cada linha da tela é uma faixa do chão a uma distância só: basta esticar essa faixa da
  textura na largura da tela. Não depende de transform 3D do CSS, que cada navegador desenha de um
  jeito (no Safari do iPhone o piso não aparecia).
*/
const OLHO = 30;
const DIST = 80;
const PLANO_ESQ = -20;
const PLANO_L = 140;
const PLANO_F = 50;
const ALT_PISO = 38.75;

function projetar(tex: HTMLCanvasElement, tela: HTMLCanvasElement) {
  const caixa = tela.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(caixa.width * dpr);
  const h = Math.round(caixa.height * dpr);
  const ctx = tela.getContext("2d");
  if (!w || !h || !ctx) return;
  tela.width = w;
  tela.height = h;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  const porCqw = w / 100;
  const fundo = (y: number) => (DIST * y) / (OLHO + y);
  for (let r = 0; r < h; r++) {
    const y = (r + 0.5) / porCqw; // cqw abaixo do rodapé
    const s = 1 + y / OLHO; // quanto essa linha do chão aumenta na tela
    const z = fundo(y);
    const passo = fundo(y + 1 / porCqw) - z;
    const sx = ((50 - 50 / s - PLANO_ESQ) / PLANO_L) * tex.width;
    const sw = (100 / s / PLANO_L) * tex.width;
    const sy = (z / PLANO_F) * tex.height;
    const sh = Math.max(1, (passo / PLANO_F) * tex.height);
    ctx.drawImage(tex, sx, sy, sw, sh, 0, r, w, 1);
  }
}

/** Brilho de cada acabamento: força do reflexo no piso. */
const REFLEXO: Record<AcabamentoId, number> = {
  polido: 1,
  brilhante: 0.8,
  acetinado: 0.45,
  natural: 0.08,
  granilhado: 0,
};
/** Quanto o reflexo borra: o polido é espelho, o acetinado é fosco. */
const BORRAO: Record<AcabamentoId, number> = {
  polido: 1.6,
  brilhante: 2.4,
  acetinado: 6,
  natural: 10,
  granilhado: 10,
};

function rgb(hex: string) {
  return [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
}

/** Mistura duas cores: t = 0 é a primeira, 1 é a segunda. */
function mistura(a: string, b: string, t: number) {
  const [x, y] = [rgb(a), rgb(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(",")})`;
}

function luz(hex: string) {
  const [r, g, b] = rgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/** Número pseudoaleatório fixo para cada peça (o desenho não muda a cada render). */
function sorte(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

type Peca = { x: number; y: number; w: number; h: number; v: number };

function pecas(estilo: EstiloId, formato: string): Peca[] {
  const [a, b] = formato.split("×").map((n) => Number.parseFloat(n));
  const lista: Peca[] = [];
  if (estilo === "madeira") {
    // réguas de 20 × 120 no sentido do fundo, com as emendas desencontradas
    for (let i = 0, x = 0; x < LARGURA; i++, x += a) {
      const desvio = (i * 47) % b;
      for (let j = -1, y = -desvio; y < FUNDO; j++, y += b)
        lista.push({ x, y, w: a, h: b, v: sorte(i * 31 + j) });
    }
    return lista;
  }
  // peças retangulares deitam o lado comprido na largura do cômodo
  const w = Math.max(a, b);
  const h = Math.min(a, b);
  const inicio = LARGURA / 2 - Math.ceil(LARGURA / 2 / w) * w;
  for (let i = 0, x = inicio; x < LARGURA; i++, x += w) {
    for (let j = 0, y = 0; y < FUNDO; j++, y += h) lista.push({ x, y, w, h, v: sorte(i * 17 + j * 101) });
  }
  return lista;
}

/*
  O chão com a foto da peça. A foto da marca nem sempre tem a proporção da peça (a da madeira é uma
  amostra quadrada), então nada é esticado: de cada foto sai um recorte na proporção exata da peça,
  em escala uniforme, com os veios correndo no comprimento dela, e cada peça recorta de um ponto
  diferente da foto. Para não ficar repetido como papel de parede, metade das peças gira 180° (a
  madeira espelha), como o assentador faz. A borda da foto (cantos arredondados da amostra) fica
  de fora. Por cima, o rejunte e o filete de luz da borda.
*/
function montarComFoto(
  foto: HTMLImageElement,
  lista: Peca[],
  junta: number,
  rejunte: string,
  claro: boolean,
  madeira: boolean,
) {
  const t = document.createElement("canvas");
  t.width = TEX_L;
  t.height = TEX_A;
  const ctx = t.getContext("2d");
  if (!ctx) return t;
  ctx.imageSmoothingQuality = "high";
  const k = TEX_L / LARGURA;
  // a área útil da foto, sem a margem (cantos arredondados e sombra da amostra)
  const mx = foto.naturalWidth * 0.05;
  const my = foto.naturalHeight * 0.05;
  const fw = foto.naturalWidth - 2 * mx;
  const fh = foto.naturalHeight - 2 * my;
  const fotoQuadrada = Math.max(fw, fh) / Math.min(fw, fh) < 1.2;
  const fotoDeitada = fw >= fh;
  for (const p of lista) {
    const x = p.x * k;
    const y = p.y * k;
    const w = p.w * k;
    const h = p.h * k;
    const pecaDeitada = p.w >= p.h;
    const comprida = Math.max(p.w, p.h) / Math.min(p.w, p.h) > 1.2;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    // os veios da foto (deitados na amostra) correm no comprimento da peça: peça em pé gira a foto 90°
    const vira = comprida && (fotoQuadrada ? !pecaDeitada : fotoDeitada !== pecaDeitada);
    if (vira) ctx.rotate(Math.PI / 2);
    if (p.v > 0.5) {
      if (madeira) ctx.scale(-1, 1);
      else ctx.rotate(Math.PI);
    }
    const [dw, dh] = vira ? [h, w] : [w, h];
    // recorte na proporção da peça, o maior que cabe na foto, num ponto diferente para cada peça
    const proporcao = dw / dh;
    const [cw, ch] = fw / fh > proporcao ? [fh * proporcao, fh] : [fw, fw / proporcao];
    const ox = mx + (fw - cw) * sorte(p.v * 97.3 + 1);
    const oy = my + (fh - ch) * sorte(p.v * 53.9 + 2);
    ctx.drawImage(foto, ox, oy, cw, ch, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }
  ctx.lineWidth = junta * k;
  ctx.strokeStyle = rejunte;
  ctx.globalAlpha = 0.85;
  for (const p of lista) ctx.strokeRect(p.x * k, p.y * k, p.w * k, p.h * k);
  ctx.lineWidth = junta * k * 0.5;
  ctx.strokeStyle = "#ffffff";
  ctx.globalAlpha = claro ? 0.35 : 0.14;
  for (const p of lista) ctx.strokeRect((p.x + junta * 0.8) * k, (p.y + junta * 0.8) * k, p.w * k, p.h * k);
  ctx.globalAlpha = 1;
  return t;
}

const alfa = (k: number, c: number) => `0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${k} 0 0 0 ${c}`;

/** Tabela que só deixa passar o ruído perto do meio: vira linha fina (veio). */
function faixa(passos: number, forca: number) {
  const meio = Math.floor(passos / 2);
  return Array.from({ length: passos }, (_, i) =>
    i === meio ? forca : Math.abs(i - meio) === 1 ? forca * 0.3 : 0,
  ).join(" ");
}

/** Filtro que desenha a textura de cada estilo com a cor dos detalhes. */
function Textura({ id, estilo, cor }: { id: string; estilo: EstiloId; cor: string }) {
  const area = { filterUnits: "userSpaceOnUse", x: 0, y: 0, width: LARGURA, height: FUNDO } as const;
  const pinta = (
    <>
      <feFlood floodColor={cor} />
      <feComposite in2="a" operator="in" />
    </>
  );

  if (estilo === "madeira")
    return (
      <filter id={id} {...area}>
        {/* fibras compridas, entortadas por uma onda larga: o desenho da tábua */}
        <feTurbulence type="fractalNoise" baseFrequency="0.035 0.005" numOctaves="2" seed="7" result="onda" />
        <feTurbulence type="fractalNoise" baseFrequency="0.42 0.011" numOctaves="3" seed="4" result="fibra" />
        <feDisplacementMap in="fibra" in2="onda" scale="12" xChannelSelector="R" yChannelSelector="G" />
        <feColorMatrix type="matrix" values={alfa(1.8, -0.66)} result="veio" />
        <feTurbulence type="fractalNoise" baseFrequency="0.9 0.03" numOctaves="1" seed="2" />
        <feColorMatrix type="matrix" values={alfa(0.7, -0.3)} result="poro" />
        <feMerge result="a">
          <feMergeNode in="veio" />
          <feMergeNode in="poro" />
        </feMerge>
        {pinta}
      </filter>
    );
  if (estilo === "marmore")
    return (
      <filter id={id} {...area}>
        <feTurbulence type="fractalNoise" baseFrequency="0.005 0.009" numOctaves="5" seed="11" />
        <feColorMatrix type="matrix" values={alfa(1, 0)} />
        <feComponentTransfer result="grossos">
          <feFuncA type="table" tableValues={faixa(45, 0.8)} />
        </feComponentTransfer>
        <feTurbulence type="fractalNoise" baseFrequency="0.013 0.02" numOctaves="4" seed="3" />
        <feColorMatrix type="matrix" values={alfa(1, 0)} />
        <feComponentTransfer result="finos">
          <feFuncA type="table" tableValues={faixa(81, 0.45)} />
        </feComponentTransfer>
        <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="4" seed="5" />
        <feColorMatrix type="matrix" values={alfa(0.42, -0.16)} result="nuvem" />
        <feMerge result="a">
          <feMergeNode in="nuvem" />
          <feMergeNode in="finos" />
          <feMergeNode in="grossos" />
        </feMerge>
        {pinta}
      </filter>
    );
  if (estilo === "cimento")
    return (
      <filter id={id} {...area}>
        <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="3" seed="8" />
        <feColorMatrix type="matrix" values={alfa(1, -0.38)} result="grandes" />
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="13" />
        <feColorMatrix type="matrix" values={alfa(0.8, -0.32)} result="manchas" />
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="2" />
        <feColorMatrix type="matrix" values={alfa(0.6, -0.22)} result="po" />
        <feMerge result="a">
          <feMergeNode in="grandes" />
          <feMergeNode in="manchas" />
          <feMergeNode in="po" />
        </feMerge>
        {pinta}
      </filter>
    );
  if (estilo === "pedra")
    return (
      <filter id={id} {...area}>
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" seed="21" />
        <feColorMatrix type="matrix" values={alfa(1.7, -0.68)} result="manchas" />
        <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="9" />
        <feColorMatrix type="matrix" values={alfa(1.3, -0.55)} result="graos" />
        <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="12" />
        <feColorMatrix type="matrix" values={alfa(3.2, -2.25)} result="poros" />
        <feMerge result="a">
          <feMergeNode in="manchas" />
          <feMergeNode in="graos" />
          <feMergeNode in="poros" />
        </feMerge>
        {pinta}
      </filter>
    );
  return (
    <filter id={id} {...area}>
      <feTurbulence type="fractalNoise" baseFrequency="0.01" numOctaves="3" seed="3" />
      <feColorMatrix type="matrix" values={alfa(0.45, -0.17)} result="nuvem" />
      <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="4" />
      <feColorMatrix type="matrix" values={alfa(0.3, -0.12)} result="po" />
      <feMerge result="a">
        <feMergeNode in="nuvem" />
        <feMergeNode in="po" />
      </feMerge>
      {pinta}
    </filter>
  );
}

export function Ambiente({
  local,
  estilo,
  referencia,
  acabamento,
  formato,
  material,
  parede,
  foco = "piso",
  rotulo,
}: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const cena = CENAS[local](uid, parede);
  const claro = luz(referencia.base) > 0.55;
  const reflexo = REFLEXO[acabamento];
  const lista = pecas(estilo, formato);
  const madeira = estilo === "madeira";
  const junta = madeira ? 0.4 : material === "ceramica" ? 1 : 0.5;
  // quanto cada peça foge do tom: régua de madeira varia bem, porcelanato liso quase nada
  const variacao = madeira ? 0.2 : estilo === "liso" ? 0.025 : 0.07;
  const rejunte = claro
    ? mistura(referencia.base, "#000000", 0.32)
    : mistura(referencia.base, "#ffffff", 0.22);

  const desenho = useRef<SVGSVGElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const textura = useRef<HTMLCanvasElement | null>(null);
  const foto = referencia.foto ? `/img/${referencia.foto.replace("pisos/", "pisos/peca/")}.webp` : null;
  const chave = `${uid}|${estilo}|${referencia.base}|${referencia.detalhe}|${acabamento}|${formato}|${material}|${foto}`;

  // a cada troca de piso: o SVG plano vira imagem, a imagem vira textura e a textura vai para o chão
  // biome-ignore lint/correctness/useExhaustiveDependencies: a chave muda junto com o desenho do piso
  useEffect(() => {
    let vivo = true;
    // peça de verdade: o chão é montado peça por peça com a foto da marca, como na obra
    if (foto) {
      const peca = new Image();
      peca.onload = () => {
        if (!vivo) return;
        const t = montarComFoto(peca, lista, junta, rejunte, claro, madeira);
        textura.current = t;
        if (tela.current) projetar(t, tela.current);
      };
      peca.src = foto;
      return () => {
        vivo = false;
      };
    }
    const svg = desenho.current;
    if (!svg) return;
    const img = new Image();
    img.onload = () => {
      if (!vivo) return;
      const t = document.createElement("canvas");
      t.width = TEX_L;
      t.height = TEX_A;
      t.getContext("2d")?.drawImage(img, 0, 0, TEX_L, TEX_A);
      textura.current = t;
      if (tela.current) projetar(t, tela.current);
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
    return () => {
      vivo = false;
    };
  }, [chave]);

  // quadro mudou de tamanho (girou o celular): pinta de novo na nova medida
  useEffect(() => {
    const el = tela.current;
    if (!el || !("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(() => {
      if (textura.current) projetar(textura.current, el);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="@container w-full">
      <div
        role="img"
        aria-label={rotulo}
        className="relative w-full overflow-hidden bg-[#e9e4dc]"
        style={{ height: `${ALTURA[foco]}cqw` }}
      >
        {/* piso em perspectiva: a textura plana vira imagem e é pintada linha a linha no canvas */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0"
          style={{ top: "30cqw", height: `${ALT_PISO}cqw` }}
        >
          <canvas ref={tela} className="absolute inset-0 block size-full" />
          <div hidden>
            <svg
              ref={desenho}
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width={TEX_L}
              height={TEX_A}
              viewBox={`0 0 ${LARGURA} ${FUNDO}`}
            >
              <defs>
                <Textura id={`${uid}-tex`} estilo={estilo} cor={referencia.detalhe} />
                {acabamento === "granilhado" ? (
                  <filter
                    id={`${uid}-aspero`}
                    filterUnits="userSpaceOnUse"
                    x="0"
                    y="0"
                    width={LARGURA}
                    height={FUNDO}
                  >
                    <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="6" />
                    <feColorMatrix type="matrix" values={alfa(1.2, -0.52)} />
                  </filter>
                ) : null}
              </defs>
              {lista.map((p) => (
                <rect
                  key={`${p.x}-${p.y}`}
                  x={p.x}
                  y={p.y}
                  width={p.w}
                  height={p.h}
                  fill={mistura(
                    referencia.base,
                    p.v > 0.5 ? "#ffffff" : madeira ? referencia.detalhe : "#000000",
                    Math.abs(p.v - 0.5) * 2 * variacao,
                  )}
                />
              ))}
              <rect width={LARGURA} height={FUNDO} fill="#fff" filter={`url(#${uid}-tex)`} />
              {acabamento === "granilhado" ? (
                <rect
                  width={LARGURA}
                  height={FUNDO}
                  fill="#000"
                  filter={`url(#${uid}-aspero)`}
                  opacity="0.5"
                />
              ) : null}
              {/* rejunte rebaixado: a linha e o filete de luz na borda de cada peça */}
              <g stroke={rejunte} strokeOpacity="0.85" strokeWidth={junta} fill="none">
                {lista.map((p) => (
                  <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width={p.w} height={p.h} />
                ))}
              </g>
              <g
                stroke="#fff"
                strokeOpacity={claro ? 0.35 : 0.14}
                strokeWidth={junta * 0.5}
                fill="none"
                transform={`translate(${junta * 0.8} ${junta * 0.8})`}
              >
                {lista.map((p) => (
                  <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width={p.w} height={p.h} />
                ))}
              </g>
            </svg>
          </div>

          {/* luz do cômodo sobre o piso */}
          <span
            className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.32),rgb(0_0_0/0.08)_26%,transparent_55%)]"
            style={{ opacity: cena.sombraParede }}
          />
          {cena.janela ? (
            <>
              <span
                className="absolute top-0 h-full mix-blend-soft-light"
                style={{
                  left: `${(cena.janela[0] / 1600) * 100 - 12}%`,
                  width: `${((cena.janela[1] - cena.janela[0]) / 1600) * 100 + 24}%`,
                  opacity: 0.7,
                  background:
                    "radial-gradient(ellipse 60% 75% at 50% 0%, rgb(255 246 220 / 0.9), transparent 70%)",
                }}
              />
              <span
                className="absolute top-0 h-[72%] mix-blend-screen transition-opacity duration-300"
                style={{
                  left: `${(cena.janela[0] / 1600) * 100}%`,
                  width: `${((cena.janela[1] - cena.janela[0]) / 1600) * 100}%`,
                  opacity: reflexo * 0.8,
                  filter: `blur(${BORRAO[acabamento] * 1.6}px)`,
                  background: "linear-gradient(to bottom, rgb(255 250 235 / 0.95), rgb(255 250 235 / 0) 85%)",
                }}
              />
            </>
          ) : (
            <span className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(255_244_214/0.16),transparent_70%)] mix-blend-screen" />
          )}
          <span
            className="absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: reflexo * 0.55 + (acabamento === "natural" ? 0.06 : 0),
              background: "linear-gradient(to bottom, rgb(255 255 255 / 0.3), transparent 50%)",
            }}
          />
          <span className="absolute inset-0 bg-[radial-gradient(ellipse_120%_95%_at_50%_0%,transparent_58%,rgb(0_0_0/0.26)_100%)]" />
        </div>

        {/* parede e móveis do cômodo, com o reflexo no piso quando tem brilho */}
        <svg
          viewBox="0 0 1600 1100"
          aria-hidden="true"
          className="absolute inset-x-0 top-0 block w-full"
          style={{ height: "68.75cqw" }}
        >
          <defs>
            {[480, ...cena.reflexos.map((r) => r.base)].map((base) => (
              <g key={base}>
                <linearGradient
                  id={`${uid}-some${base}`}
                  x1="0"
                  y1={base}
                  x2="0"
                  y2={base + (base === 480 ? 220 : 150)}
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0" stopColor="#fff" />
                  <stop offset="1" stopColor="#000" />
                </linearGradient>
                <mask id={`${uid}-mascara${base}`}>
                  <rect y={base} width="1600" height={1100 - base} fill={`url(#${uid}-some${base})`} />
                </mask>
              </g>
            ))}
            <filter id={`${uid}-espelho`} x="-5%" y="-5%" width="110%" height="110%">
              <feGaussianBlur stdDeviation={BORRAO[acabamento]} />
            </filter>
            <filter id={`${uid}-sombra`} x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation="7" />
            </filter>
          </defs>
          {cena.parede}
          {reflexo > 0.2 ? (
            <>
              <g mask={`url(#${uid}-mascara480)`} opacity={reflexo * 0.3} filter={`url(#${uid}-espelho)`}>
                <g transform="translate(0 960) scale(1 -1)">{cena.parede}</g>
              </g>
              {cena.reflexos.map(({ base, no }) => (
                <g
                  key={base}
                  mask={`url(#${uid}-mascara${base})`}
                  opacity={reflexo * 0.36}
                  filter={`url(#${uid}-espelho)`}
                >
                  <g transform={`translate(0 ${base * 2}) scale(1 -1)`}>{no}</g>
                </g>
              ))}
            </>
          ) : null}
          <g filter={`url(#${uid}-sombra)`}>{cena.sombras}</g>
          {cena.moveis}
        </svg>
      </div>
    </div>
  );
}
