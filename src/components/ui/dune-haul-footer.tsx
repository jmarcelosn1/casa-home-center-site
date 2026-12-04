import * as React from "react";

/*
  Rodapé "Dune Haul" adaptado à Casa Home Center: um cartão escuro com a logo, os links, as lojas e as
  redes, flutuando sobre uma paisagem de céu azul e colinas de grama verde salpicadas de florzinhas
  amarelas e brancas. Uma estrada de asfalto com faixas amarelas desce do horizonte, onde fica a loja
  desenhada (a fachada grafite com a moldura amarela, como nas fotos), e o caminhão da loja (cabine
  amarela, baú grafite com a logo) sai de lá, faz a curva, freia derrapando de lado (a lateral do baú com a logo fica de frente para você),
  buzina "BEEP BEEP!" e segue viagem até passar por você.

  A história, como no componente original: quando o rodapé entra na tela as colinas sobem de trás para
  frente, os arbustos brotam e a estrada se pavimenta do horizonte até você; o cartão flutua e o texto
  entra em cascata. Depois o caminhão vem, buzina e dá a volta de novo. As colinas ficam em
  profundidades diferentes (paralaxe com a rolagem e com o mouse). Tocar no caminhão (é um botão de
  verdade) faz ele buzinar de verdade, piscar os faróis e acelerar.

  Tudo é desenho SVG daqui (nada é baixado, exceto a logo da loja, que já está no site). Para rodar
  leve no celular, em relação ao original: sem textura granulada, sem sombras com filtro nas colinas,
  poeira e sombra do caminhão sem desfoque, o caminhão numa camada própria e menos florzinhas. O laço de
  animação só roda com o rodapé na tela; com "reduzir movimento" o caminhão fica parado no meio do vale.
*/

export interface DuneHaulTruckColors {
  trailer: string;
  trailerTop: string;
  trailerSide: string;
  cab: string;
  cabTop: string;
  cabSide: string;
  glass: string;
  wheel: string;
  lights: string;
}

export interface DuneHaulPalette {
  /** Céu, do alto até o horizonte. */
  sky: [string, string];
  /** O brilho do sol baixo no horizonte. */
  glow: string;
  /** Cada camada de colina: luz, meio e sombra, do fundo para a frente. */
  far: [string, string, string];
  mid: [string, string, string];
  ground: [string, string, string];
  front: [string, string, string];
  near: [string, string, string];
  /** Os arbustos do horizonte: luz e sombra. */
  shrub: [string, string];
  /** As florzinhas espalhadas pela grama. */
  specks: string[];
  road: string;
  roadEdge: string;
  roadShade: string;
  truck: DuneHaulTruckColors;
  /** O cartão. */
  card: string;
  ink: string;
  muted: string;
  line: string;
  /** Destaque: foco, sublinhados e botões ao passar o mouse. */
  accent: string;
  accentInk: string;
}

export interface DuneHaulLink {
  label: string;
  /** Uma linha menor embaixo (ex.: "Maranhão · ver no mapa"). */
  sub?: string;
  href?: string;
  /** Abre em outra aba. */
  external?: boolean;
  /** Em vez de link, um botão (ex.: abrir uma categoria na busca do início). */
  onClick?: () => void;
}

export interface DuneHaulColumn {
  title: string;
  links: DuneHaulLink[];
}

export interface DuneHaulSocial {
  icon: "whatsapp" | "instagram";
  href: string;
  /** Nome acessível. */
  label: string;
}

export interface DuneHaulFooterProps {
  /** Nome da marca (vai no texto acessível da logo). */
  name: string;
  brandHref?: string;
  /** A logo no cartão. */
  logo: React.ReactNode;
  /** Uma frase curta embaixo da logo. */
  tagline?: string;
  columns: DuneHaulColumn[];
  socials?: DuneHaulSocial[];
  copyright: string;
  palette?: DuneHaulPalette;
  /** Qual espalhado de florzinhas. Qualquer inteiro. */
  seed?: number;
  /** Segundos do caminhão do horizonte até você. */
  tripSeconds?: number;
  /** A palavra do balão da buzina. */
  honk?: string;
  /** Buzina sozinho uma vez, na primeira viagem. */
  greet?: boolean;
  /** Buzina com som (Web Audio) quando tocam no caminhão. */
  sound?: boolean;
  /** Paralaxe com rolagem e mouse. */
  parallax?: boolean;
  maxWidth?: string;
  /** Altura mínima (o rodapé cresce se o cartão precisar). */
  height?: string;
  /** A menor altura de paisagem que fica livre embaixo do cartão. */
  sceneMinHeight?: string;
  className?: string;
}

/** Céu azul, grama verde, estrada de asfalto com faixas amarelas e o caminhão nas cores da loja. */
export const PALETA_CASA: DuneHaulPalette = {
  sky: ["#6fb9ec", "#d9efff"],
  glow: "#fff6c9",
  far: ["#d5eeb3", "#bde294", "#a5d47a"],
  mid: ["#c6e8a0", "#a6d77a", "#8bc65f"],
  ground: ["#b6df8c", "#93ca63", "#76b548"],
  front: ["#a6d67a", "#7fbc4f", "#62a238"],
  near: ["#97cd6a", "#6aae40", "#4f912e"],
  shrub: ["#86c25e", "#3f7f2a"],
  specks: ["#ffffff", "#ffd404", "#fff4c2", "#ffe25a"],
  road: "#7d8187",
  roadEdge: "#ffd404",
  roadShade: "#2a2c30",
  truck: {
    trailer: "#34373c",
    trailerTop: "#4a4e55",
    trailerSide: "#2a2c30",
    cab: "#ffd404",
    cabTop: "#ffe45c",
    cabSide: "#d6a800",
    glass: "#26313b",
    wheel: "#141416",
    lights: "#fff7d6",
  },
  card: "#18181a",
  ink: "#ffffff",
  muted: "rgba(255,255,255,0.66)",
  line: "rgba(255,255,255,0.12)",
  accent: "#ffd404",
  accentInk: "#18181a",
};

// #region cena — geometria pura (a mesma do componente original)

/** O viewBox da cena. Toda camada usa o mesmo, presa embaixo no centro e cortada para cobrir. */
export const DHF_W = 1440;
export const DHF_H = 900;
/** A linha de fuga da estrada: a largura e o caminhão crescem com a distância abaixo dela. */
export const DHF_HORIZON = 572;

/** Sorteio com semente (mulberry32) → [0, 1). */
export function dhfRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Uma colina arredondada: crista em (cx, top), descendo até `base` com larguras próprias de cada lado. */
export interface DhfDome {
  cx: number;
  wl: number;
  wr: number;
  top: number;
  base: number;
}

export function dhfDomeY(d: DhfDome, x: number) {
  const u = (x - d.cx) / (x < d.cx ? d.wl : d.wr);
  return d.base - (d.base - d.top) * Math.exp(-u * u * 1.15);
}

export function dhfDomePath(d: DhfDome) {
  const x0 = d.cx - d.wl * 2.6;
  const x1 = d.cx + d.wr * 2.6;
  const steps = 48;
  let s = `M${x0.toFixed(1)} ${DHF_H + 80}`;
  for (let i = 0; i <= steps; i++) {
    const x = x0 + ((x1 - x0) * i) / steps;
    s += `L${x.toFixed(1)} ${dhfDomeY(d, x).toFixed(1)}`;
  }
  return `${s}L${x1.toFixed(1)} ${DHF_H + 80}Z`;
}

export function dhfCrestPath(d: DhfDome) {
  const x0 = d.cx - d.wl * 1.7;
  const x1 = d.cx + d.wr * 1.7;
  let s = "";
  for (let i = 0; i <= 32; i++) {
    const x = x0 + ((x1 - x0) * i) / 32;
    s += `${i ? "L" : "M"}${x.toFixed(1)} ${(dhfDomeY(d, x) + 1).toFixed(1)}`;
  }
  return s;
}

/** Chão plano visto de uma câmera baixa: (X, Z) no chão cai em x = centro + X·F/Z, y = horizonte + F/Z. */
export const DHF_F = 328;
export function dhfProject(X: number, Z: number) {
  const g = DHF_F / Math.max(0.05, Z);
  return [DHF_W / 2 + X * g, DHF_HORIZON + g];
}

export interface DhfSample {
  X: number;
  Z: number;
  nX: number;
  nZ: number;
  s: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
}

/** A estrada: uma curva Catmull–Rom por pontos [X, Z] do chão, do fundo para perto, amostrada. */
export function dhfRoad(pts: number[][], perSeg: number) {
  const out = [] as DhfSample[];
  const ponto = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let g = 0; g < pts.length - 1; g++) {
    const [p0, p1, p2, p3] = [ponto(g - 1), ponto(g), ponto(g + 1), ponto(g + 2)];
    for (let i = g === 0 ? 0 : 1; i <= perSeg; i++) {
      const t = i / perSeg;
      const t2 = t * t;
      const t3 = t2 * t;
      const cr = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      const X = cr(p0[0], p1[0], p2[0], p3[0]);
      const Z = cr(p0[1], p1[1], p2[1], p3[1]);
      const [x, y] = dhfProject(X, Z);
      out.push({ X, Z, nX: 0, nZ: 0, s: 0, x, y, dx: 0, dy: 1 });
    }
  }
  for (let i = 0; i < out.length; i++) {
    const p = out[Math.max(0, i - 1)];
    const n = out[Math.min(out.length - 1, i + 1)];
    const gl = Math.hypot(n.X - p.X, n.Z - p.Z) || 1;
    const tX = (n.X - p.X) / gl;
    const tZ = (n.Z - p.Z) / gl;
    out[i].nX = tZ;
    out[i].nZ = -tX;
    const sl = Math.hypot(n.x - p.x, n.y - p.y) || 1;
    out[i].dx = (n.x - p.x) / sl;
    out[i].dy = (n.y - p.y) / sl;
    if (i > 0) out[i].s = out[i - 1].s + Math.hypot(out[i].X - out[i - 1].X, out[i].Z - out[i - 1].Z);
  }
  return out;
}

export function dhfAt(road: DhfSample[], s: number) {
  const last = road[road.length - 1];
  if (s <= 0) return road[0];
  if (s >= last.s) return last;
  let lo = 0;
  let hi = road.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (road[mid].s <= s) lo = mid;
    else hi = mid;
  }
  const a = road[lo];
  const b = road[hi];
  const t = (s - a.s) / (b.s - a.s || 1);
  const lerp = (u: number, v: number) => u + (v - u) * t;
  const dx = lerp(a.dx, b.dx);
  const dy = lerp(a.dy, b.dy);
  const dl = Math.hypot(dx, dy) || 1;
  const nX = lerp(a.nX, b.nX);
  const nZ = lerp(a.nZ, b.nZ);
  const nl = Math.hypot(nX, nZ) || 1;
  return {
    X: lerp(a.X, b.X),
    Z: lerp(a.Z, b.Z),
    nX: nX / nl,
    nZ: nZ / nl,
    s,
    x: lerp(a.x, b.x),
    y: lerp(a.y, b.y),
    dx: dx / dl,
    dy: dy / dl,
  };
}

/** Uma faixa ao longo da estrada entre dois afastamentos do eixo, pavimentada só até a distância `upto`. */
export function dhfBand(road: DhfSample[], a: number, b: number, upto: number) {
  if (upto <= 0) return "";
  const left = [] as string[];
  const right = [] as string[];
  const push = (p: DhfSample) => {
    const l = dhfProject(p.X + p.nX * a, p.Z + p.nZ * a);
    const r = dhfProject(p.X + p.nX * b, p.Z + p.nZ * b);
    left.push(`${l[0].toFixed(1)} ${l[1].toFixed(1)}`);
    right.push(`${r[0].toFixed(1)} ${r[1].toFixed(1)}`);
  };
  for (const p of road) {
    if (p.s > upto) {
      push(dhfAt(road, upto));
      break;
    }
    push(p);
  }
  if (left.length < 2) return "";
  return `M${left.join("L")}L${right.reverse().join("L")}Z`;
}

/** Quão rápido o caminhão anda na profundidade Z (devagar longe, para a parte do horizonte não demorar). */
export function dhfPace(Z: number) {
  return Math.max(0.2, Z) ** 1.15;
}

export function dhfTripCost(road: DhfSample[]) {
  let t = 0;
  for (let i = 1; i < road.length; i++)
    t += (road[i].s - road[i - 1].s) / dhfPace((road[i].Z + road[i - 1].Z) / 2);
  return t;
}

export function dhfAtTime(road: DhfSample[], f: number) {
  const goal = dhfTripCost(road) * Math.min(1, Math.max(0, f));
  let t = 0;
  for (let i = 1; i < road.length; i++) {
    const step = (road[i].s - road[i - 1].s) / dhfPace((road[i].Z + road[i - 1].Z) / 2);
    if (t + step >= goal) return road[i - 1].s + ((goal - t) / (step || 1)) * (road[i].s - road[i - 1].s);
    t += step;
  }
  return road[road.length - 1].s;
}

/** Envoltória convexa (cadeia monótona) de pontos [x, y], no sentido anti-horário. */
export function dhfHull(points: number[][]) {
  const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cross = (o: number[], a: number[], b: number[]) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [] as number[][];
  for (const q of p) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
    lower.push(q);
  }
  const upper = [] as number[][];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
    upper.push(q);
  }
  upper.pop();
  lower.pop();
  return lower.concat(upper);
}

export function dhfPoly(points: number[][]) {
  return points.length ? `M${points.map((q) => `${q[0].toFixed(2)} ${q[1].toFixed(2)}`).join("L")}Z` : "";
}

/** Uma caixa vista de frente e de cima: silhueta, tampo e a lateral que fica para a câmera. */
export function dhfBox(face: number[], back: number[], shrink: number) {
  const [x0, y0, x1, y1] = face;
  const cx = (x0 + x1) / 2;
  const r = (x: number, y: number) => [cx + (x - cx) * shrink + back[0], y1 + (y - y1) * shrink + back[1]];
  const f = [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ];
  const k = [r(x0, y0), r(x1, y0), r(x1, y1), r(x0, y1)];
  const top = [f[0], f[1], k[1], k[0]];
  const side = back[0] < 0 ? [f[0], k[0], k[3], f[3]] : [f[1], k[1], k[2], f[2]];
  return { hull: dhfHull(f.concat(k)), top, side, front: f, rear: k };
}

/**
  O caminhão andando na direção (dx, dy) da tela: a cabine de frente, o baú atrás seguindo a curva.
  `lado` (0 a 1) vira o caminhão de lado, como na freada: a frente estreita, a cabine e o baú se
  alongam e a lateral do baú (com a logo) fica comprida, de frente para quem olha.
*/
export function dhfTruck(dx: number, dy: number, lado = 0) {
  const fw = 1 - 0.5 * lado;
  const len = 64 * (0.42 + 0.58 * Math.min(1, Math.abs(dx) * 1.25)) * (1 + 0.55 * lado);
  const back = [-dx * len, -dy * len - 6];
  const cabBack = [back[0] * 0.3, back[1] * 0.3];
  const trailerFront = [back[0] * 0.34, back[1] * 0.34];
  const comprido = 0.66 * (1 + 0.75 * lado);
  const cab = dhfBox([-20 * fw, -40, 20 * fw, -7], cabBack, 0.96);
  const trailer = dhfBox(
    [-23 * fw + trailerFront[0], -62 + trailerFront[1], 23 * fw + trailerFront[0], -13 + trailerFront[1]],
    [back[0] * comprido, back[1] * comprido],
    0.9,
  );
  const along = (q: number[][], t: number) => [
    q[3][0] + (q[2][0] - q[3][0]) * t,
    q[3][1] + (q[2][1] - q[3][1]) * t + 4.5,
  ];
  const bl = Math.hypot(back[0], back[1]) || 1;
  const escala = Math.min(1, Math.max(0.28, bl / 64));
  const axis = [(back[0] / bl) * escala, (back[1] / bl) * escala];
  const wheels = [along(trailer.side, 0.5 + 0.2 * lado), along(trailer.side, 0.84 + 0.04 * lado)];
  const cabWheels = [along(cab.side, 0.6 - 0.12 * lado)];
  return { cab, trailer, back, wheels, cabWheels, axis, fw };
}

/** Um ponto (u, v) dentro de um quadrilátero [frente-alto, trás-alto, trás-baixo, frente-baixo]. */
export function dhfQuadPt(q: number[][], u: number, v: number) {
  const top = [q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1] + (q[1][1] - q[0][1]) * u];
  const bot = [q[3][0] + (q[2][0] - q[3][0]) * u, q[3][1] + (q[2][1] - q[3][1]) * u];
  return [top[0] + (bot[0] - top[0]) * v, top[1] + (bot[1] - top[1]) * v];
}

/** Um retângulo (u0..u1, v0..v1) desenhado dentro do quadrilátero. */
export function dhfQuadRect(q: number[][], u0: number, u1: number, v0: number, v1: number) {
  return dhfPoly([dhfQuadPt(q, u0, v0), dhfQuadPt(q, u1, v0), dhfQuadPt(q, u1, v1), dhfQuadPt(q, u0, v1)]);
}

export function dhfWheel(c: number[], axis: number[], r: number) {
  let d = "";
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const x = c[0] + axis[0] * r * Math.cos(a);
    const y = c[1] + axis[1] * r * Math.cos(a) + r * Math.sin(a);
    d += `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return `${d}Z`;
}

/** viewBox → px de CSS com preserveAspectRatio="xMidYMax slice". */
export function dhfFit(w: number, h: number) {
  const s = Math.max(w / DHF_W, h / DHF_H);
  return { s, ox: (w - DHF_W * s) / 2, oy: h - DHF_H * s };
}

export function dhfEaseOut(t: number) {
  const c = Math.min(1, Math.max(0, t));
  return 1 - (1 - c) ** 3;
}
// #endregion

/** A estrada no chão, [X, Z], do horizonte (na porta da loja) até depois dos seus pés. */
const ROAD_PTS = [
  [12.6, 27],
  [8, 12],
  [4.6, 6],
  [3.25, 3.65],
  [1.25, 2.3],
  [-0.2, 1.5],
  [-0.5, 0.9],
  [-0.4, 0.55],
];
const ROAD_W = 0.86;
const TRUCK_K = 0.0078;
const LANE = 0.2;
/** Onde a estrada começa na tela: a porta da loja desenhada fica bem ali. */
const [LOJA_X, LOJA_Y] = dhfProject(ROAD_PTS[0][0], ROAD_PTS[0][1]);

type DhfLayerKey = "far" | "mid" | "ground" | "front" | "near";

interface DhfLayerDef {
  key: DhfLayerKey;
  depth: number;
  domes: DhfDome[];
  specks: number;
  speckR: number;
}

/* menos florzinhas que no original (o celular agradece), mesmas colinas */
const LAYERS: DhfLayerDef[] = [
  {
    key: "far",
    depth: 0.12,
    specks: 12,
    speckR: 2.6,
    domes: [
      { cx: -60, wl: 260, wr: 300, top: 392, base: 640 },
      { cx: 1500, wl: 300, wr: 260, top: 398, base: 640 },
      { cx: 610, wl: 250, wr: 230, top: 512, base: 640 },
      { cx: 1040, wl: 230, wr: 300, top: 520, base: 640 },
    ],
  },
  {
    key: "mid",
    depth: 0.26,
    specks: 28,
    speckR: 3,
    domes: [
      { cx: 300, wl: 420, wr: 330, top: 452, base: 720 },
      { cx: 1210, wl: 330, wr: 420, top: 476, base: 720 },
    ],
  },
  {
    key: "ground",
    depth: 0.44,
    specks: 130,
    speckR: 3.4,
    domes: [{ cx: 860, wl: 560, wr: 640, top: 582, base: 800 }],
  },
  {
    key: "front",
    depth: 0.7,
    specks: 60,
    speckR: 4,
    domes: [
      { cx: 40, wl: 300, wr: 360, top: 618, base: 960 },
      { cx: 1440, wl: 330, wr: 320, top: 600, base: 960 },
    ],
  },
  {
    key: "near",
    depth: 1,
    specks: 46,
    speckR: 4.6,
    domes: [
      { cx: 150, wl: 260, wr: 250, top: 790, base: 1040 },
      { cx: 1380, wl: 280, wr: 260, top: 770, base: 1040 },
    ],
  },
];

const SHRUBS = [
  { x: 560, y: 524, r: 26 },
  { x: 1180, y: 548, r: 20 },
];

const SHRUB_LOBES = [
  [0, 0.05, 0.86],
  [-0.52, 0.22, 0.58],
  [0.54, 0.2, 0.6],
  [-0.24, -0.4, 0.56],
  [0.28, -0.36, 0.54],
];

/** Uma florzinha: [x, y, r, cor, opacidade]. */
function growSpecks(seed: number) {
  const rnd = dhfRng(seed);
  return LAYERS.map((L) =>
    L.domes.map((d) => {
      const out = [] as number[][];
      const x0 = d.cx - d.wl * 2;
      const x1 = d.cx + d.wr * 2;
      const yMax = Math.min(DHF_H + 10, d.base + 120);
      let guard = 0;
      while (out.length < L.specks && guard++ < L.specks * 30) {
        const x = x0 + rnd() * (x1 - x0);
        const y = d.top + Math.sqrt(rnd()) * (yMax - d.top);
        if (y < dhfDomeY(d, x) + 3) continue;
        const near = Math.min(1, Math.max(0.15, (y - 380) / (DHF_H - 380)));
        const r = L.speckR * near * (0.45 + rnd() * 0.75);
        out.push([x, y, Math.max(0.5, r), Math.floor(rnd() * 4), 0.45 + rnd() * 0.55]);
      }
      return out;
    }),
  );
}

let audioCtx = null as AudioContext | null;

/** Uma buzina de dois tons, "BEEP BEEP", sintetizada (nada é baixado). */
function playHorn() {
  try {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    const ctx = audioCtx;
    if (ctx.state === "suspended") ctx.resume();
    const t0 = ctx.currentTime + 0.01;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1500;
    lp.Q.value = 0.8;
    const master = ctx.createGain();
    master.gain.value = 0.16;
    lp.connect(master);
    master.connect(ctx.destination);
    const blast = (start: number, dur: number, level: number) => {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(level, start + 0.018);
      g.gain.setValueAtTime(level * 0.9, start + dur - 0.05);
      g.gain.linearRampToValueAtTime(0, start + dur);
      g.connect(lp);
      for (const f of [311, 392, 466]) {
        const o = ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(f * 1.012, start);
        o.frequency.linearRampToValueAtTime(f, start + 0.06);
        o.frequency.linearRampToValueAtTime(f * 0.985, start + dur);
        o.connect(g);
        o.start(start);
        o.stop(start + dur + 0.02);
      }
    };
    blast(t0, 0.24, 0.7);
    blast(t0 + 0.32, 0.24, 0.6);
  } catch {
    // sem áudio, tudo bem
  }
}

type DhfPartMap = {
  shadow?: SVGPathElement | null;
  beams?: SVGPathElement | null;
  wheels?: SVGPathElement | null;
  hubs?: SVGPathElement | null;
  cWheels?: SVGPathElement | null;
  cHubs?: SVGPathElement | null;
  tHull?: SVGPathElement | null;
  tSide?: SVGPathElement | null;
  tTop?: SVGPathElement | null;
  tFront?: SVGPathElement | null;
  cHull?: SVGPathElement | null;
  cSide?: SVGPathElement | null;
  cTop?: SVGPathElement | null;
  face?: SVGGElement | null;
  flare?: SVGPathElement | null;
  logo?: SVGImageElement | null;
  /** A faixa amarela embaixo da lateral do baú e a janela da cabine. */
  tStripe?: SVGPathElement | null;
  cWin?: SVGPathElement | null;
  /** A carroceria (baú e cabine) que mergulha na freada; as rodas ficam no chão. */
  bodyT?: SVGGElement | null;
  bodyC?: SVGGElement | null;
  /** As marcas de pneu da derrapada, no asfalto. */
  skid?: SVGPathElement | null;
};

/** A proporção da logo (logo-240.webp, 240 × 152). */
const LOGO_ASPECT = 240 / 152;
/** Até onde (na profundidade) o caminhão desce antes de parar de lado. */
const Z_PARADA = 1.62;
/** Segundos parado de lado, mostrando a logo. */
const PARADO_S = 2.8;

const suave = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
/** A menor volta de um ângulo para outro (radianos). */
const giro = (de: number, para: number) =>
  ((((para - de) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI;

export default function DuneHaulFooter({
  name,
  brandHref = "#inicio",
  logo,
  tagline,
  columns,
  socials = [],
  copyright,
  palette = PALETA_CASA,
  seed = 11,
  tripSeconds = 11,
  honk = "BEEP BEEP!",
  greet = true,
  sound = true,
  parallax = true,
  maxWidth = "1080px",
  height = "780px",
  sceneMinHeight = "300px",
  className = "",
}: DuneHaulFooterProps) {
  const rootRef = React.useRef(null as HTMLElement | null);
  const sceneRef = React.useRef(null as HTMLDivElement | null);
  const layerRefs = React.useRef([] as (HTMLDivElement | null)[]);
  const roadRefs = React.useRef([] as (SVGPathElement | null)[]);
  const truckRef = React.useRef(null as SVGGElement | null);
  const partRefs = React.useRef({} as DhfPartMap);
  const puffRefs = React.useRef([] as (SVGCircleElement | null)[]);
  const hitRef = React.useRef(null as HTMLButtonElement | null);
  const bubbleRef = React.useRef(null as HTMLDivElement | null);
  const honkAt = React.useRef(Number.NEGATIVE_INFINITY);
  const boostAt = React.useRef(Number.NEGATIVE_INFINITY);
  const revealAt = React.useRef(null as number | null);
  const [inView, setInView] = React.useState(false);
  const uid = `dhf${React.useId().replace(/[^A-Za-z0-9_-]/g, "")}`;

  const c = palette;
  const specks = React.useMemo(() => growSpecks(seed), [seed]);
  const road = React.useMemo(() => dhfRoad(ROAD_PTS, 36), []);

  const opts = React.useRef({ tripSeconds, greet, sound, parallax });
  opts.current = { tripSeconds, greet, sound, parallax };

  // a cena já nasce pronta (pedido da loja: nada "carregando" quando a pessoa chega no rodapé): a estrada
  // já pavimentada, as colinas e os arbustos no lugar e os textos à vista. Isso acontece quando a página
  // abre, ainda atrás da tela de carregamento; quando a pessoa rola até aqui, o caminhão só dirige.
  React.useEffect(() => {
    if (revealAt.current === null) revealAt.current = Number.NEGATIVE_INFINITY;
    setInView(true);
  }, []);

  // o que fica além do fim da página (no iPhone, a faixa atrás da barra do Safari e o puxão no fim da
  // rolagem) mostra a cor de fundo da página, que é clara. Com o fim do rodapé na tela, essa cor vira o
  // verde da grama, e a paisagem continua em vez de acabar numa faixa branca.
  const fimRef = React.useRef(null as HTMLDivElement | null);
  const chao = c.near[1];
  React.useEffect(() => {
    const fim = fimRef.current;
    if (!fim) return;
    const raiz = document.documentElement;
    const io = new IntersectionObserver(
      (entries) => {
        raiz.style.backgroundColor = entries.some((e) => e.isIntersecting) ? chao : "";
      },
      { rootMargin: "0px 0px 240px 0px" },
    );
    io.observe(fim);
    return () => {
      io.disconnect();
      raiz.style.backgroundColor = "";
    };
  }, [chao]);

  const honkNow = React.useCallback((withSound: boolean) => {
    const now = performance.now();
    if (now - honkAt.current < 450) return;
    honkAt.current = now;
    boostAt.current = now;
    if (withSound && opts.current.sound) playHorn();
    // o balão sai do caminhão e cada "BEEP" pula na hora do seu toque da buzina
    const b = bubbleRef.current;
    if (b?.animate) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      for (const a of b.getAnimations()) a.cancel();
      b.animate(
        reduced
          ? [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }]
          : [
              { opacity: 0, transform: "translate(-50%, -80%) scale(.35) rotate(-10deg)" },
              { opacity: 1, transform: "translate(-50%, -106%) scale(1.1) rotate(3deg)", offset: 0.1 },
              { opacity: 1, transform: "translate(-50%, -100%) scale(1) rotate(-2deg)", offset: 0.18 },
              { opacity: 1, transform: "translate(-50%, -102%) scale(1) rotate(0deg)", offset: 0.85 },
              { opacity: 0, transform: "translate(-50%, -125%) scale(.92) rotate(0deg)" },
            ],
        { duration: 1900, easing: "cubic-bezier(.2,.8,.2,1)" },
      );
      if (!reduced)
        b.querySelectorAll<HTMLElement>(".dhf-beep").forEach((w, i) => {
          for (const a of w.getAnimations()) a.cancel();
          w.animate(
            [
              { opacity: 0, transform: "scale(.2) translateY(6px)" },
              { opacity: 1, transform: "scale(1.3) translateY(-3px)", offset: 0.55 },
              { opacity: 1, transform: "scale(1) translateY(0)" },
            ],
            { duration: 280, delay: 60 + i * 320, easing: "cubic-bezier(.3,1.6,.5,1)", fill: "backwards" },
          );
        });
    }
  }, []);

  // o laço da cena: pavimentar a estrada, dirigir o caminhão, poeira e paralaxe (só com o rodapé na tela)
  React.useEffect(() => {
    const root = rootRef.current;
    const scene = sceneRef.current;
    const truck = truckRef.current;
    if (!root || !scene || !truck) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = road[road.length - 1].s;
    const cost = dhfTripCost(road);
    const parts = partRefs.current;

    let w = scene.clientWidth;
    let h = scene.clientHeight;
    let fit = dhfFit(w, h);
    // no celular a paisagem é uma faixa embaixo do cartão: o botão e o balão somam a altura dela
    let topo = scene.offsetTop;
    let raf = 0;
    let visible = false;
    let last = performance.now();
    // a parada de lado: o ponto da estrada, o lado para onde a frente vira (o da curva) e o ângulo
    const sParada = road.find((q) => q.Z <= Z_PARADA)?.s ?? total * 0.8;
    const pParada = dhfAt(road, sParada);
    const angAlvo = pParada.dx < 0 ? Math.PI : 0;
    // as fases: esperando na loja, andando, freando de lado, parado buzinando (e anda de novo)
    let fase = (reduced ? "parado" : "espera") as "espera" | "anda" | "freia" | "parado";
    let faseAt = performance.now();
    let jaParou = false;
    let s = reduced ? sParada : -1;
    let freioDe = 0;
    let freioDur = 1;
    let ang = reduced ? angAlvo : Number.NaN;
    let angFreio = 0;
    let ladoK = reduced ? 1 : 0;
    let vel = 0;
    let velAntes = 0;
    let mergulho = 0;
    let mergulhoV = 0;
    const marcas = [[], []] as number[][][];
    let marcaAlfa = 0;
    let marcaLarg = 4;
    let waitUntil = 0;
    let paved = -1;
    // depois do fim da estrada o caminhão continua reto na mesma direção, até sair da tela inteiro;
    // só então volta para a loja (antes ele sumia com o baú ainda aparecendo)
    const ultimo = road[road.length - 1];
    const pontoEm = (sv: number) => {
      if (sv <= total) return dhfAt(road, sv);
      const d = sv - total;
      const X = ultimo.X - ultimo.nZ * d;
      const Z = Math.max(0.12, ultimo.Z + ultimo.nX * d);
      const [x, y] = dhfProject(X, Z);
      return { ...ultimo, X, Z, s: sv, x, y };
    };
    let foraDaTela = false;
    let fimAt = 0;
    let frenteFora = false;
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    let scrollE = 1;
    const offs = LAYERS.map(() => [0, 0]);
    const puffs = Array.from({ length: puffRefs.current.length }, () => ({
      x: 0,
      y: 0,
      r: 0,
      born: -1e9,
      life: 900,
      alfa: 0.3,
    }));
    let puffNext = 0;
    let puffI = 0;

    const pave = (upto: number) => {
      if (Math.abs(upto - paved) < 0.5) return;
      paved = upto;
      const hw = ROAD_W / 2;
      const bands = [
        [-hw * 1.1, hw * 1.1],
        [-hw, hw],
        [-hw * 0.9, -hw * 0.86],
        [hw * 0.86, hw * 0.9],
        [-hw * 0.03, hw * 0.03],
      ];
      bands.forEach((b, i) => {
        const el = roadRefs.current[i];
        if (el) el.setAttribute("d", dhfBand(road, b[0], b[1], upto));
      });
    };

    const set = (k: keyof DhfPartMap, d: string) => {
      const el = parts[k];
      if (el) el.setAttribute("d", d);
    };

    const frame = () => {
      raf = 0;
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const o = opts.current;
      const t0 = revealAt.current;
      const since = t0 === null ? -1 : now - t0;

      // 1. pavimentar: de 0,8 s a 2,2 s a estrada se estende do horizonte até você
      if (t0 === null) pave(0);
      else if (t0 === Number.NEGATIVE_INFINITY) pave(total + 1);
      else pave(since > 2400 ? total + 1 : dhfAtTime(road, dhfEaseOut((since - 800) / 1600)));

      // 2. dirigir: sai da loja acelerando, desce a estrada, freia derrapando de lado (a lateral do baú
      // com a logo fica de frente para quem olha), buzina parado e segue viagem até passar por você
      const go = t0 !== null && (t0 === Number.NEGATIVE_INFINITY || since > 1900);
      const base = cost / o.tripSeconds;
      const tf = (now - faseAt) / 1000;
      if (go && !reduced) {
        if (fase === "espera") {
          if (now >= waitUntil) {
            fase = "anda";
            faseAt = now;
            s = 0;
            jaParou = false;
            ang = Number.NaN;
            foraDaTela = false;
            frenteFora = false;
            fimAt = 0;
            ladoK = 0;
            vel = 0;
          }
        } else if (fase === "anda") {
          const p = pontoEm(s);
          const boost = 1 + 0.9 * Math.exp(-(now - boostAt.current) / 900);
          // arranca devagar (da loja e depois da parada) e pega velocidade
          const arranque = 0.08 + 0.92 * suave(tf / (jaParou ? 1.3 : 1.8));
          // depois do fim da estrada ele não freia perto da câmera: mantém o embalo e acelera para sair
          const ritmo = s > total ? dhfPace(ultimo.Z) * (1.4 + (s - total) * 3) : dhfPace(p.Z);
          vel = base * ritmo * boost * arranque;
          // a freada é de desaceleração constante: a distância sai da velocidade que ele tem
          // a distância da freada sai da velocidade que ele tem (~1,3 s de freada)
          const dFreio = base * dhfPace(Z_PARADA) * 0.45;
          if (!jaParou && s + vel * dt >= sParada - dFreio) {
            fase = "freia";
            faseAt = now;
            freioDe = s;
            freioDur = Math.min(1.8, Math.max(0.8, (3 * (sParada - s)) / Math.max(vel, 1e-3)));
            angFreio = Number.isFinite(ang) ? ang : Math.atan2(p.dy, p.dx);
            marcas[0] = [];
            marcas[1] = [];
            marcaAlfa = 0.42;
          } else {
            s += vel * dt;
            if (s > total && (foraDaTela || s > total + 3)) {
              fase = "espera";
              s = -1;
              waitUntil = now + 1600;
            }
          }
        } else if (fase === "freia") {
          const u = Math.min(1, tf / freioDur);
          // freada suave: a velocidade vai a zero devagar (1 − u)², sem tranco no fim
          s = freioDe + (sParada - freioDe) * (1 - (1 - u) ** 3);
          vel = ((3 * (sParada - freioDe)) / freioDur) * (1 - u) ** 2;
          if (u >= 1) {
            fase = "parado";
            faseAt = now;
            vel = 0;
            if (o.greet) honkNow(false);
          }
        } else if (tf > PARADO_S) {
          fase = "anda";
          faseAt = now;
          jaParou = true;
        }
      }
      let truckVisible = false;
      if (s >= 0) {
        const p = pontoEm(s);
        const [lx, ly] = dhfProject(p.X + p.nX * LANE, p.Z + p.nZ * LANE);
        const sc = (DHF_F / p.Z) * TRUCK_K;

        // a direção na tela: segue a estrada (suavizada, sem tremer nas curvas); na freada a frente
        // vira até ficar de lado, e depois da parada volta para a estrada
        const angEstrada = Math.atan2(p.dy, p.dx);
        if (fase === "freia") {
          // o relógio da fase lido agora: no quadro em que a freada começa, o tf de cima ainda é o da
          // fase anterior, e o caminhão aparecia já de lado por um quadro (a travadinha)
          const k = suave(Math.min(1, ((now - faseAt) / 1000 / freioDur) * 1.1));
          ang = angFreio + giro(angFreio, angAlvo) * k;
          ladoK = k;
        } else if (fase === "parado") {
          ang = angAlvo;
          ladoK = 1;
        } else {
          if (!Number.isFinite(ang)) ang = angEstrada;
          ang += giro(ang, angEstrada) * Math.min(1, dt * 7);
          ladoK += (0 - ladoK) * Math.min(1, dt * 3.4);
        }
        const hx = Math.cos(ang);
        const hy = Math.sin(ang);

        // o mergulho da carroceria: abaixa a frente na freada, balança quando para e empina na arrancada
        if (!reduced && dt > 0) {
          const acc = (vel - velAntes) / dt / Math.max(1e-3, base * dhfPace(p.Z));
          const alvo = Math.max(-2, Math.min(3, -acc * 2.6));
          mergulhoV += (80 * (alvo - mergulho) - 12 * mergulhoV) * dt;
          mergulho += mergulhoV * dt;
        }
        velAntes = vel;

        const since2 = now - honkAt.current;
        const bounce = reduced ? 0 : Math.sin(Math.min(1, since2 / 380) * Math.PI) * 3.5;
        const idle = reduced ? 0 : Math.sin(now / 55) * (fase === "parado" ? 0.35 : 0.25);
        const fade = Math.min(1, s / 2.5);
        truck.setAttribute(
          "transform",
          `translate(${lx.toFixed(2)} ${ly.toFixed(2)}) scale(${sc.toFixed(4)})`,
        );
        // passando pela câmera: some num esmaecer rápido enquanto ainda anda, nunca de uma vez
        // (perto da câmera o alto do baú quase não desce na tela, então espera a cabine sair por baixo)
        if (s > total || frenteFora) fimAt ||= now;
        const saida = fimAt ? Math.max(0, 1 - (now - fimAt) / 520) : 1;
        truck.style.opacity = String(fade * saida);
        const geo = dhfTruck(hx, hy, ladoK);
        const lift = -bounce + idle;
        const lifted = (q: number[][]) => q.map((v) => [v[0], v[1] + lift]);
        const tHull = lifted(geo.trailer.hull);
        const cHull = lifted(geo.cab.hull);
        set("tHull", dhfPoly(tHull));
        set("tTop", dhfPoly(lifted(geo.trailer.top)));
        set("tFront", dhfPoly(lifted(geo.trailer.front)));
        const ladoBau = lifted(geo.trailer.side);
        set("tSide", dhfPoly(ladoBau));
        set("tStripe", dhfQuadRect(ladoBau, 0.02, 0.98, 0.8, 0.88));
        set("cHull", dhfPoly(cHull));
        set("cTop", dhfPoly(lifted(geo.cab.top)));
        const ladoCab = lifted(geo.cab.side);
        set("cSide", dhfPoly(ladoCab));
        set("cWin", dhfQuadRect(ladoCab, 0.1, 0.56, 0.12, 0.46));

        // a logo da loja pintada na lateral do baú: o retângulo da logo vai para a lateral (afim),
        // sempre lendo da esquerda para a direita e sem esticar (a proporção da logo é mantida)
        const logo = parts.logo;
        if (logo) {
          const trasEsq = ladoBau[1][0] < ladoBau[0][0];
          const [o0, u1, v1] = trasEsq
            ? [ladoBau[1], ladoBau[0], ladoBau[2]]
            : [ladoBau[0], ladoBau[1], ladoBau[3]];
          const largura = Math.hypot(u1[0] - o0[0], u1[1] - o0[1]);
          const altura = Math.hypot(v1[0] - o0[0], v1[1] - o0[1]) || 1;
          let hL = altura * 0.6;
          let wL = hL * LOGO_ASPECT;
          if (wL > largura * 0.82) {
            wL = largura * 0.82;
            hL = wL / LOGO_ASPECT;
          }
          const lw = wL / Math.max(1, largura);
          const lh = hL / altura;
          logo.setAttribute("x", ((1 - lw) / 2).toFixed(3));
          logo.setAttribute("y", ((0.8 - lh) / 2).toFixed(3));
          logo.setAttribute("width", lw.toFixed(3));
          logo.setAttribute("height", lh.toFixed(3));
          logo.setAttribute(
            "transform",
            `matrix(${(u1[0] - o0[0]).toFixed(3)} ${(u1[1] - o0[1]).toFixed(3)} ${(v1[0] - o0[0]).toFixed(3)} ${(v1[1] - o0[1]).toFixed(3)} ${o0[0].toFixed(2)} ${o0[1].toFixed(2)})`,
          );
          logo.style.opacity = largura > 14 ? "1" : "0";
        }

        // o caixote do caminhão (para o mergulho, o botão e o balão)
        let x0 = Number.POSITIVE_INFINITY;
        let x1 = Number.NEGATIVE_INFINITY;
        let y0 = Number.POSITIVE_INFINITY;
        let y1 = Number.NEGATIVE_INFINITY;
        for (const q of tHull.concat(cHull)) {
          x0 = Math.min(x0, q[0]);
          x1 = Math.max(x1, q[0]);
          y0 = Math.min(y0, q[1]);
          y1 = Math.max(y1, q[1]);
        }
        const inclina = `rotate(${(mergulho * hx).toFixed(2)} ${((x0 + x1) / 2).toFixed(1)} ${y1.toFixed(1)})`;
        parts.bodyT?.setAttribute("transform", inclina);
        parts.bodyC?.setAttribute("transform", inclina);

        const rr = geo.trailer.rear;
        const fw = geo.fw;
        set(
          "shadow",
          dhfPoly(
            dhfHull([
              [-24 * fw, 2],
              [24 * fw, 2],
              [rr[2][0] + 2, rr[2][1] + 15 + 6 * ladoK],
              [rr[3][0] - 2, rr[3][1] + 15 + 6 * ladoK],
            ]),
          ),
        );
        const ring = (list: number[][], r: number) =>
          list.map((q) => dhfWheel([q[0], q[1] + lift], geo.axis, r)).join("");
        set("wheels", ring(geo.wheels, 6.5));
        set("hubs", ring(geo.wheels, 2.6));
        set("cWheels", ring(geo.cabWheels, 6.5));
        set("cHubs", ring(geo.cabWheels, 2.6));
        const face = parts.face;
        if (face) face.setAttribute("transform", `translate(0 ${lift.toFixed(2)}) scale(${fw.toFixed(3)} 1)`);
        const flash = Math.exp(-since2 / 260);
        if (parts.beams) parts.beams.style.opacity = String(flash * 0.9 * (1 - ladoK));
        if (parts.flare) parts.flare.style.opacity = String(flash);

        // as marcas de pneu da derrapada: a roda de trás do baú e a da cabine riscam o asfalto
        const noChao = (q: number[]) => [lx + q[0] * sc, ly + (q[1] + 6.5) * sc];
        if (fase === "freia") {
          marcas[0].push(noChao(geo.wheels[1]));
          marcas[1].push(noChao(geo.cabWheels[0]));
          marcaLarg = 4.2 * sc;
        } else if (fase === "anda" && jaParou) {
          marcaAlfa = Math.max(0, marcaAlfa - dt / 3);
        }
        const skid = parts.skid;
        if (skid) {
          skid.setAttribute(
            "d",
            marcas
              .filter((m) => m.length > 1)
              .map((m) => `M${m.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("L")}`)
              .join(""),
          );
          skid.setAttribute("stroke-width", marcaLarg.toFixed(2));
          skid.style.opacity = marcaAlfa.toFixed(3);
        }

        // poeira das rodas de trás: um pouco andando, uma nuvem na freada
        const freando = fase === "freia";
        if (!reduced && go && (vel > 0 || freando) && now > puffNext && sc > 0.25) {
          puffNext = now + (freando ? 45 : 140);
          const pf = puffs[puffI++ % puffs.length];
          const side = freando ? (puffI % 2 ? geo.wheels[1] : geo.cabWheels[0]) : puffI % 2 ? rr[3] : rr[2];
          pf.x = lx + side[0] * sc;
          pf.y = ly + (side[1] + (freando ? 6 : 10)) * sc;
          pf.r = (freando ? 4.8 : 3.2) * sc;
          pf.life = freando ? 1200 : 900;
          pf.alfa = freando ? 0.5 : 0.3;
          pf.born = now;
        }
        // o botão e o balão acompanham o caminhão, em px de CSS
        const L = offs[2];
        const cssX = (x: number) => fit.ox + (lx + x * sc) * fit.s + L[0];
        const cssY = (y: number) => topo + fit.oy + (ly + y * sc) * fit.s + L[1];
        const bx0 = cssX(x0);
        const bx1 = cssX(x1);
        const by0 = cssY(y0);
        const by1 = cssY(y1 + 8);
        const hw = Math.max(44, bx1 - bx0 + 8);
        const hh = Math.max(44, by1 - by0 + 8);
        const hit = hitRef.current;
        if (hit) {
          hit.style.transform = `translate(${((bx0 + bx1) / 2 - hw / 2).toFixed(1)}px,${((by0 + by1) / 2 - hh / 2).toFixed(1)}px)`;
          hit.style.width = `${hw.toFixed(1)}px`;
          hit.style.height = `${hh.toFixed(1)}px`;
          hit.style.visibility = fade * saida > 0.5 && by0 < topo + h + 10 ? "visible" : "hidden";
        }
        const bub = bubbleRef.current;
        if (bub) {
          bub.style.left = `${((bx0 + bx1) / 2).toFixed(1)}px`;
          bub.style.top = `${(by0 - 8).toFixed(1)}px`;
        }
        frenteFora = cssY(-30) > topo + h;
        foraDaTela = saida <= 0 || by0 > topo + h + 4 || bx1 < -4 || bx0 > w + 4;
        truckVisible = true;
      }
      if (!truckVisible) {
        truck.style.opacity = "0";
        if (hitRef.current) hitRef.current.style.visibility = "hidden";
        if (parts.skid) parts.skid.style.opacity = "0";
      }

      // 3. poeira (sem desfoque: só some aos poucos)
      puffs.forEach((pf, i) => {
        const el = puffRefs.current[i];
        if (!el) return;
        const a = (now - pf.born) / pf.life;
        if (a < 0 || a > 1) {
          el.style.opacity = "0";
          return;
        }
        el.setAttribute("cx", (pf.x + a * pf.r * 1.5).toFixed(1));
        el.setAttribute("cy", (pf.y - a * pf.r * 2).toFixed(1));
        el.setAttribute("r", (pf.r * (0.6 + a * 1.8)).toFixed(2));
        el.style.opacity = ((1 - a) * pf.alfa).toFixed(3);
      });

      // 4. paralaxe: rolando para dentro, as colinas da frente sobem mais rápido que as do fundo
      if (o.parallax && !reduced) {
        const r = root.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        scrollE = Math.min(1, Math.max(0, (vh - r.top) / Math.max(1, r.height)));
        tx += (px - tx) * Math.min(1, dt * 4);
        ty += (py - ty) * Math.min(1, dt * 4);
      } else {
        scrollE = 1;
        tx = 0;
        ty = 0;
      }
      LAYERS.forEach((Ly, i) => {
        const el = layerRefs.current[i];
        if (!el) return;
        const ox = -tx * Ly.depth * 22;
        const oy = (1 - scrollE) * Ly.depth * 140 - ty * Ly.depth * 8;
        offs[i][0] = ox;
        offs[i][1] = oy;
        el.style.transform = `translate3d(${ox.toFixed(2)}px,${oy.toFixed(2)}px,0)`;
      });

      if (visible) raf = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!raf && visible) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const onMove = (e: PointerEvent) => {
      const r = scene.getBoundingClientRect();
      px = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
      py = ((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1;
    };
    const onLeave = () => {
      px = 0;
      py = 0;
    };
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    const ro = new ResizeObserver(() => {
      w = scene.clientWidth;
      h = scene.clientHeight;
      fit = dhfFit(w, h);
      topo = scene.offsetTop;
      kick();
    });
    ro.observe(scene);
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) kick();
    });
    io.observe(root);
    // um quadro antes de aparecer, para a cena já estar montada
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, [road, honkNow]);

  const g = (k: string) => `${uid}-${k}`;
  const layerColors = [c.far, c.mid, c.ground, c.front, c.near];

  return (
    <footer
      ref={rootRef}
      className={`dhf-root${inView ? " dhf-in" : ""}${className ? ` ${className}` : ""}`}
      style={
        {
          minHeight: height,
          "--dhf-card": c.card,
          "--dhf-ink": c.ink,
          "--dhf-muted": c.muted,
          "--dhf-line": c.line,
          "--dhf-accent": c.accent,
          "--dhf-accent-ink": c.accentInk,
          "--dhf-max": maxWidth,
          "--dhf-scene-min": sceneMinHeight,
          "--dhf-sky0": c.sky[0],
          "--dhf-sky1": c.sky[1],
        } as React.CSSProperties
      }
    >
      <style>{DHF_CSS}</style>

      {/* as nuvens ficam no céu do rodapé inteiro (aparecem dos lados do cartão) */}
      <div className="dhf-sky" aria-hidden="true">
        <Nuvens />
      </div>
      <div ref={sceneRef} className="dhf-scene" aria-hidden="true">
        <div
          className="dhf-glow"
          style={{ background: `radial-gradient(closest-side, ${c.glow}, transparent)` }}
        />

        {LAYERS.map((L, li) => {
          const col = layerColors[li];
          return (
            <div
              key={L.key}
              className={`dhf-layer dhf-layer-${L.key}`}
              style={{ "--dhf-i": li } as React.CSSProperties}
            >
              <div
                ref={(el) => {
                  layerRefs.current[li] = el;
                }}
                className="dhf-drift"
              >
                <svg
                  aria-hidden="true"
                  viewBox={`0 0 ${DHF_W} ${DHF_H}`}
                  preserveAspectRatio="xMidYMax slice"
                >
                  <defs>
                    <radialGradient id={g(`d${li}`)} cx="0.4" cy="0.08" r="0.8" fx="0.36" fy="0.04">
                      <stop offset="0" stopColor={col[0]} />
                      <stop offset="0.42" stopColor={col[1]} />
                      <stop offset="1" stopColor={col[2]} />
                    </radialGradient>
                    {li === 1 ? (
                      <linearGradient id={g("haze")} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor={c.sky[1]} stopOpacity="0" />
                        <stop offset="0.55" stopColor={c.sky[1]} stopOpacity="0.45" />
                        <stop offset="1" stopColor={c.sky[1]} stopOpacity="0" />
                      </linearGradient>
                    ) : null}
                  </defs>
                  {li === 1 ? (
                    <rect x="-300" y="430" width={DHF_W + 600} height="230" fill={`url(#${g("haze")})`} />
                  ) : null}
                  {li === 0
                    ? SHRUBS.map((b, bi) => (
                        <g
                          key={`${b.x}-${b.y}`}
                          className="dhf-shrub"
                          style={{ "--dhf-sd": bi } as React.CSSProperties}
                        >
                          <defs>
                            <radialGradient
                              id={g(`s${bi}`)}
                              gradientUnits="userSpaceOnUse"
                              cx={b.x - b.r * 0.35}
                              cy={b.y - b.r * 0.55}
                              r={b.r * 1.5}
                            >
                              <stop offset="0" stopColor={c.shrub[0]} />
                              <stop offset="1" stopColor={c.shrub[1]} />
                            </radialGradient>
                          </defs>
                          {SHRUB_LOBES.map((l) => (
                            <circle
                              key={`${l[0]}-${l[1]}`}
                              cx={b.x + l[0] * b.r}
                              cy={b.y + l[1] * b.r}
                              r={l[2] * b.r}
                              fill={`url(#${g(`s${bi}`)})`}
                            />
                          ))}
                        </g>
                      ))
                    : null}
                  {L.domes.map((d, di) => (
                    <g key={`${d.cx}-${d.top}`}>
                      <path d={dhfDomePath(d)} fill={`url(#${g(`d${li}`)})`} />
                      <path
                        d={dhfCrestPath(d)}
                        fill="none"
                        stroke={col[0]}
                        strokeWidth={1.5 + li * 0.5}
                        strokeLinecap="round"
                        opacity={0.7}
                      />
                      {specks[li][di].map((p) => (
                        <circle
                          key={`${p[0].toFixed(1)}-${p[1].toFixed(1)}`}
                          cx={p[0].toFixed(1)}
                          cy={p[1].toFixed(1)}
                          r={p[2].toFixed(2)}
                          fill={c.specks[p[3] % c.specks.length]}
                          opacity={p[4].toFixed(2)}
                        />
                      ))}
                    </g>
                  ))}
                  {li === 2 ? (
                    <g>
                      <defs>
                        <linearGradient
                          id={g("fade")}
                          gradientUnits="userSpaceOnUse"
                          x1="0"
                          y1="586"
                          x2="0"
                          y2="640"
                        >
                          <stop offset="0" stopColor="#fff" stopOpacity="0" />
                          <stop offset="1" stopColor="#fff" stopOpacity="1" />
                        </linearGradient>
                        <mask
                          id={g("mask")}
                          maskUnits="userSpaceOnUse"
                          x="-300"
                          y="0"
                          width={DHF_W + 600}
                          height={DHF_H + 200}
                        >
                          <rect
                            x="-300"
                            y="560"
                            width={DHF_W + 600}
                            height={DHF_H}
                            fill={`url(#${g("fade")})`}
                          />
                        </mask>
                        <linearGradient
                          id={g("road")}
                          gradientUnits="userSpaceOnUse"
                          x1="0"
                          y1="586"
                          x2="0"
                          y2="900"
                        >
                          <stop offset="0" stopColor={c.road} stopOpacity="0.85" />
                          <stop offset="1" stopColor={c.road} />
                        </linearGradient>
                      </defs>
                      {/* a loja desenhada no horizonte, bem onde a estrada começa */}
                      <g transform={`translate(${LOJA_X.toFixed(1)} ${(LOJA_Y + 2).toFixed(1)}) scale(0.62)`}>
                        <Fachada />
                      </g>
                      <g mask={`url(#${g("mask")})`}>
                        <path
                          ref={(el) => {
                            roadRefs.current[0] = el;
                          }}
                          fill={c.roadShade}
                          opacity={0.28}
                        />
                        <path
                          ref={(el) => {
                            roadRefs.current[1] = el;
                          }}
                          fill={`url(#${g("road")})`}
                        />
                        <path
                          ref={(el) => {
                            roadRefs.current[2] = el;
                          }}
                          fill={c.roadEdge}
                          opacity="0.9"
                        />
                        <path
                          ref={(el) => {
                            roadRefs.current[3] = el;
                          }}
                          fill={c.roadEdge}
                          opacity="0.9"
                        />
                        <path
                          ref={(el) => {
                            roadRefs.current[4] = el;
                          }}
                          fill="#fff"
                          opacity="0.55"
                        />
                      </g>
                    </g>
                  ) : null}
                </svg>
                {/* o caminhão e a poeira numa camada só deles: mexer neles não redesenha a grama */}
                {li === 2 ? (
                  <svg
                    aria-hidden="true"
                    className="dhf-truck-layer"
                    viewBox={`0 0 ${DHF_W} ${DHF_H}`}
                    preserveAspectRatio="xMidYMax slice"
                  >
                    <defs>
                      <linearGradient id={g("beam")} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor={c.truck.lights} stopOpacity="0.85" />
                        <stop offset="1" stopColor={c.truck.lights} stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    {/* as marcas de pneu ficam no asfalto, embaixo do caminhão (o laço desenha) */}
                    <path
                      ref={(el) => {
                        partRefs.current.skid = el;
                      }}
                      fill="none"
                      stroke="#2a2c30"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ opacity: 0 }}
                    />
                    {Array.from({ length: 18 }, (_, i) => (
                      <circle
                        // biome-ignore lint/suspicious/noArrayIndexKey: bolinhas de poeira fixas, reaproveitadas
                        key={i}
                        ref={(el) => {
                          puffRefs.current[i] = el;
                        }}
                        fill="#e9efe0"
                        style={{ opacity: 0 }}
                      />
                    ))}
                    <g ref={truckRef} style={{ opacity: 0 }}>
                      <path
                        ref={(el) => {
                          partRefs.current.shadow = el;
                        }}
                        fill={c.roadShade}
                        opacity="0.22"
                      />
                      <path
                        ref={(el) => {
                          partRefs.current.beams = el;
                        }}
                        d="M-16 -16 L-60 70 L60 70 L16 -16 Z"
                        fill={`url(#${g("beam")})`}
                        style={{ opacity: 0 }}
                      />
                      <path
                        ref={(el) => {
                          partRefs.current.wheels = el;
                        }}
                        fill={c.truck.wheel}
                      />
                      <path
                        ref={(el) => {
                          partRefs.current.hubs = el;
                        }}
                        fill={c.truck.cabSide}
                      />
                      <g
                        ref={(el) => {
                          partRefs.current.bodyT = el;
                        }}
                      >
                        <path
                          ref={(el) => {
                            partRefs.current.tHull = el;
                          }}
                          fill={c.truck.trailerSide}
                        />
                        <path
                          ref={(el) => {
                            partRefs.current.tSide = el;
                          }}
                          fill={c.truck.trailerSide}
                        />
                        <path
                          ref={(el) => {
                            partRefs.current.tStripe = el;
                          }}
                          fill={c.truck.cab}
                        />
                        {/* a logo na lateral do baú (posição e tamanho vêm do laço, a cada quadro) */}
                        <image
                          ref={(el) => {
                            partRefs.current.logo = el;
                          }}
                          href="/img/logo-240.webp"
                          x="0.1"
                          y="0.18"
                          width="0.8"
                          height="0.64"
                          preserveAspectRatio="none"
                          style={{ opacity: 0 }}
                        />
                        <path
                          ref={(el) => {
                            partRefs.current.tFront = el;
                          }}
                          fill={c.truck.trailer}
                        />
                        <path
                          ref={(el) => {
                            partRefs.current.tTop = el;
                          }}
                          fill={c.truck.trailerTop}
                        />
                      </g>
                      <path
                        ref={(el) => {
                          partRefs.current.cWheels = el;
                        }}
                        fill={c.truck.wheel}
                      />
                      <path
                        ref={(el) => {
                          partRefs.current.cHubs = el;
                        }}
                        fill={c.truck.cabSide}
                      />
                      <g
                        ref={(el) => {
                          partRefs.current.bodyC = el;
                        }}
                      >
                        <path
                          ref={(el) => {
                            partRefs.current.cHull = el;
                          }}
                          fill={c.truck.cabSide}
                        />
                        <path
                          ref={(el) => {
                            partRefs.current.cSide = el;
                          }}
                          fill={c.truck.cabSide}
                        />
                        <path
                          ref={(el) => {
                            partRefs.current.cWin = el;
                          }}
                          fill={c.truck.glass}
                        />
                        <path
                          ref={(el) => {
                            partRefs.current.cTop = el;
                          }}
                          fill={c.truck.cabTop}
                        />
                        <g
                          ref={(el) => {
                            partRefs.current.face = el;
                          }}
                        >
                          <TruckFace colors={c.truck} />
                          <path
                            ref={(el) => {
                              partRefs.current.flare = el;
                            }}
                            d="M-19 -15 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M9 -15 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0"
                            fill={c.truck.lights}
                            opacity="0.7"
                            style={{ opacity: 0 }}
                          />
                        </g>
                      </g>
                    </g>
                  </svg>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <div className="dhf-wrap">
        <div className="dhf-card">
          <div className="dhf-top">
            <div className="dhf-brand-col">
              <a
                className="dhf-brand dhf-r"
                style={{ "--d": 0 } as React.CSSProperties}
                href={brandHref}
                aria-label={name}
              >
                {logo}
              </a>
              {tagline ? (
                <p className="dhf-tagline dhf-r" style={{ "--d": 0.6 } as React.CSSProperties}>
                  {tagline}
                </p>
              ) : null}
            </div>
            <div className="dhf-cols">
              {columns.map((col, ci) => (
                <nav className="dhf-col" key={col.title} aria-label={col.title}>
                  <h3 className="dhf-r" style={{ "--d": 1 + ci } as React.CSSProperties}>
                    {col.title}
                  </h3>
                  <ul>
                    {col.links.map((l, li) => (
                      <li
                        key={l.label}
                        className="dhf-r"
                        style={{ "--d": 1.6 + ci + li * 0.35 } as React.CSSProperties}
                      >
                        {l.onClick ? (
                          <button type="button" className="dhf-link" onClick={l.onClick}>
                            {l.label}
                          </button>
                        ) : (
                          <a
                            className="dhf-link"
                            href={l.href || "#"}
                            {...(l.external ? { target: "_blank", rel: "noopener" } : {})}
                          >
                            {l.label}
                            {l.sub ? <span className="dhf-sub">{l.sub}</span> : null}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
          </div>
          <div className="dhf-rule" />
          <div className="dhf-bar">
            <p className="dhf-r" style={{ "--d": 4.5 } as React.CSSProperties}>
              {copyright}
            </p>
            {socials.length ? (
              <ul className="dhf-social">
                {socials.map((so, i) => (
                  <li key={so.icon} className="dhf-r" style={{ "--d": 4.6 + i * 0.4 } as React.CSSProperties}>
                    <a href={so.href} target="_blank" rel="noopener" aria-label={so.label}>
                      <SocialIcon icon={so.icon} />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>
      <div className="dhf-spacer" />
      <div ref={fimRef} className="dhf-fim" aria-hidden="true" />

      <button
        ref={hitRef}
        type="button"
        className="dhf-hit"
        aria-label="Buzinar o caminhão da Casa Home Center"
        onClick={() => honkNow(true)}
      />
      <div ref={bubbleRef} className="dhf-bubble" aria-hidden="true">
        {honk.split(" ").map((w) => (
          <span key={w} className="dhf-beep">
            {w}
          </span>
        ))}
      </div>
    </footer>
  );
}

/** A frente da cabine, em unidades locais: para-brisa, grade, faróis, para-choque, rodas da frente. */
function TruckFace({ colors }: { colors: DuneHaulTruckColors }) {
  return (
    <g>
      <rect x="-19" y="-8" width="9" height="10" rx="3" fill={colors.wheel} />
      <rect x="10" y="-8" width="9" height="10" rx="3" fill={colors.wheel} />
      <rect x="-20" y="-40" width="40" height="33" rx="5" fill={colors.cab} />
      <path
        d="M-16 -36 H16 Q17.5 -36 17.2 -34.4 L15.6 -26 Q15.3 -24.6 13.8 -24.6 H-13.8 Q-15.3 -24.6 -15.6 -26 L-17.2 -34.4 Q-17.5 -36 -16 -36 Z"
        fill={colors.glass}
      />
      <path d="M-12 -35 L-6 -35 L-11 -25.6 L-14 -25.6 Z" fill="#fff" opacity="0.22" />
      <rect x="-8" y="-21" width="16" height="9" rx="1.6" fill="#2a2c30" />
      <path d="M-6 -19 H6 M-6 -16.5 H6 M-6 -14 H6" stroke={colors.cab} strokeWidth="1" />
      <rect x="-17" y="-19" width="7" height="5" rx="2" fill={colors.lights} />
      <rect x="10" y="-19" width="7" height="5" rx="2" fill={colors.lights} />
      <rect x="-21" y="-10" width="42" height="4.5" rx="2" fill="#2a2c30" />
    </g>
  );
}

/**
  A loja desenhada, a partir das fotos das fachadas: prédio grafite, platibanda escura, a moldura
  amarela (pilar e marquise), a vitrine de vidro com os produtos lá dentro, a porta aberta de onde o
  caminhão sai e o letreiro com a logo. Base no (0, 0), 240 de largura.
*/
function Fachada() {
  return (
    <g>
      <rect x="-132" y="-4" width="264" height="7" rx="2" fill="#d8dcd2" />
      {/* o prédio: a parede grafite acima da moldura é alta, como nas fotos, para a logo caber inteira */}
      <rect x="-120" y="-136" width="240" height="134" fill="#3a3d42" />
      <rect x="-120" y="-136" width="240" height="9" fill="#2a2c30" />
      <rect x="-120" y="-127" width="240" height="2" fill="#4c5057" />
      {[-24, 0, 24, 48, 72, 96].map((x) => (
        <rect key={x} x={x} y="-124" width="1.4" height="58" fill="#2f3237" />
      ))}
      {/* moldura amarela: marquise e pilar */}
      <rect x="-108" y="-66" width="222" height="14" fill="#ffd404" />
      <rect x="-108" y="-52" width="222" height="3" fill="#d6a800" />
      <rect x="-108" y="-66" width="14" height="64" fill="#ffd404" />
      <rect x="-94" y="-52" width="3" height="50" fill="#d6a800" />
      {/* vitrine */}
      <rect x="-88" y="-47" width="196" height="45" fill="#9cbcd2" />
      <path d="M-74 -47 L-56 -47 L-78 -2 L-88 -2 L-88 -16 Z" fill="#fff" opacity="0.3" />
      <path d="M44 -47 L56 -47 L38 -2 L26 -2 Z" fill="#fff" opacity="0.22" />
      {/* produtos lá dentro */}
      <rect x="-82" y="-16" width="11" height="14" fill="#ffd404" opacity="0.85" />
      <rect x="-69" y="-13" width="9" height="11" fill="#eef3f6" opacity="0.9" />
      <rect x="62" y="-18" width="15" height="16" fill="#c9a983" opacity="0.85" />
      <rect x="80" y="-13" width="11" height="11" fill="#e63946" opacity="0.7" />
      {/* caixilhos */}
      {[-52, 30, 70].map((x) => (
        <rect key={x} x={x} y="-47" width="2.6" height="45" fill="#2a2c30" />
      ))}
      <rect x="-88" y="-26" width="196" height="2" fill="#2a2c30" opacity="0.8" />
      {/* a porta aberta, escura: de onde o caminhão sai */}
      <rect x="-14" y="-44" width="40" height="42" fill="#1f2830" />
      <rect x="-14" y="-44" width="40" height="3" fill="#2a2c30" />
      {/* letreiro com a logo da loja: na proporção dela (240 × 152), inteira na parede grafite, com
          folga acima da marquise amarela (antes o "Home Center" caía em cima do amarelo) */}
      <image
        href="/img/logo-240.webp"
        x="-108"
        y="-121"
        width="74"
        height="46.9"
        preserveAspectRatio="xMidYMid meet"
      />
    </g>
  );
}

/** Nuvens paradas no céu, à esquerda e à direita (o cartão fica no meio). */
function Nuvens() {
  const nuvem = (x: number, y: number, s: number) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`} fill="#fff">
      <ellipse cx="0" cy="0" rx="46" ry="16" opacity="0.95" />
      <circle cx="-18" cy="-10" r="18" opacity="0.95" />
      <circle cx="10" cy="-16" r="22" opacity="0.95" />
      <circle cx="32" cy="-6" r="14" opacity="0.95" />
    </g>
  );
  return (
    <svg
      aria-hidden="true"
      className="dhf-clouds"
      viewBox={`0 0 ${DHF_W} ${DHF_H}`}
      preserveAspectRatio="xMidYMid slice"
    >
      {nuvem(140, 300, 1.1)}
      {nuvem(1290, 250, 1.3)}
      {nuvem(1060, 380, 0.7)}
      {nuvem(330, 410, 0.6)}
    </svg>
  );
}

function SocialIcon({ icon }: { icon: DuneHaulSocial["icon"] }) {
  if (icon === "instagram")
    return (
      <svg
        viewBox="0 0 24 24"
        width={18}
        height={18}
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
      >
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" width={19} height={19} aria-hidden="true" fill="currentColor">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.24-8.23 4.54 0 8.23 3.69 8.23 8.23 0 4.55-3.69 8.24-8.23 8.24Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.17.24-.64.8-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
    </svg>
  );
}

const DHF_CSS = `
.dhf-root {
  --dhf-scene-h: 480px;
  position: relative; display: grid; grid-template-rows: auto minmax(var(--dhf-scene-min), 1fr);
  width: 100%; overflow: hidden; isolation: isolate; color: var(--dhf-ink);
  font-family: inherit; -webkit-font-smoothing: antialiased;
  /* céu azul de verdade até perto das colinas; só clareia rente ao horizonte */
  background: linear-gradient(180deg, var(--dhf-sky0) 0%, var(--dhf-sky0) calc(100% - var(--dhf-scene-h) - 160px),
    var(--dhf-sky1) calc(100% - var(--dhf-scene-h) * 0.42));
}
/* marca o fim da página: com ele na tela, o fundo atrás da página vira o verde da grama */
.dhf-fim { position: absolute; left: 0; right: 0; bottom: 0; height: 1px; pointer-events: none; }
.dhf-sky { position: absolute; inset: 0; z-index: 0; pointer-events: none; }
.dhf-scene { position: absolute; inset: 0; z-index: 0; pointer-events: none; }
/* a paisagem é uma faixa embaixo do cartão, na proporção da largura: o horizonte com a loja
   desenhada sempre aparece logo abaixo dele */
@media (min-width: 761px) {
  .dhf-root { grid-template-rows: auto minmax(max(330px, calc(32.6vw - 40px)), 1fr); }
  .dhf-root { --dhf-scene-h: max(380px, 32.6vw); }
  .dhf-scene { top: auto; height: var(--dhf-scene-h); }
}
.dhf-glow {
  position: absolute; left: 50%; top: 30%; width: 120%; height: 46%; transform: translateX(-50%);
  opacity: 0; transition: opacity 2.4s ease;
}
.dhf-in .dhf-glow { opacity: .9; }
.dhf-clouds { position: absolute; inset: 0; display: block; width: 100%; height: 100%; opacity: 0; transition: opacity 1.6s ease .2s; }
.dhf-in .dhf-clouds { opacity: 1; }
.dhf-layer {
  position: absolute; inset: 0; opacity: 0; transform: translate3d(0, calc(90px + var(--dhf-i) * 40px), 0);
  transition: opacity .9s ease calc(var(--dhf-i) * 110ms), transform 1.6s cubic-bezier(.16,1,.3,1) calc(var(--dhf-i) * 110ms);
}
.dhf-in .dhf-layer { opacity: 1; transform: none; }
.dhf-drift { position: absolute; inset: 0; will-change: transform; }
.dhf-drift svg {
  position: absolute; inset: 0; display: block; width: 100%; height: 100%; max-width: none; overflow: visible;
}
.dhf-drift svg.dhf-truck-layer { will-change: transform; }
.dhf-shrub {
  transform-box: fill-box; transform-origin: 50% 100%; transform: scale(0);
  transition: transform .9s cubic-bezier(.34,1.56,.64,1) calc(700ms + var(--dhf-sd) * 160ms);
}
.dhf-in .dhf-shrub { transform: none; }

.dhf-wrap { position: relative; z-index: 2; padding: clamp(28px, 6vw, 72px) 16px 0; }
.dhf-card {
  position: relative; width: 100%; max-width: var(--dhf-max); margin: 0 auto;
  background: var(--dhf-card); border-radius: 22px; padding: clamp(22px, 3vw, 32px) clamp(20px, 3vw, 32px) clamp(18px, 2.4vw, 22px);
  box-shadow: 0 0 0 1px rgba(255,255,255,.06), 0 30px 70px -30px rgba(10, 40, 20, .55), 0 12px 24px -18px rgba(10, 40, 20, .35);
  opacity: 0; transform: translateY(28px) scale(.985);
  transition: opacity .9s ease .2s, transform 1.2s cubic-bezier(.16,1,.3,1) .2s;
}
.dhf-in .dhf-card { opacity: 1; transform: none; }
.dhf-r {
  opacity: 0; transform: translateY(10px);
  transition: opacity .7s ease, transform .9s cubic-bezier(.16,1,.3,1);
  transition-delay: calc(450ms + var(--d) * 70ms);
}
.dhf-in .dhf-r { opacity: 1; transform: none; }

.dhf-top { display: flex; justify-content: space-between; gap: 32px 48px; flex-wrap: wrap; }
.dhf-brand-col { display: flex; flex-direction: column; gap: 12px; max-width: 30ch; }
.dhf-brand { display: inline-flex; align-self: flex-start; border-radius: 8px; outline: none; }
.dhf-brand img { display: block; height: 44px; width: auto; }
.dhf-tagline { margin: 0; font-size: 14px; line-height: 1.5; color: var(--dhf-muted); }
.dhf-cols { display: grid; grid-template-columns: repeat(3, auto); gap: 24px clamp(28px, 5vw, 64px); }
.dhf-col h3 {
  margin: 0 0 10px; font-size: 12px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase;
  color: var(--dhf-accent);
}
.dhf-col ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 7px; }
.dhf-link {
  position: relative; display: inline-block; padding: 2px 0; font: inherit; font-size: 14px; line-height: 1.45;
  color: var(--dhf-muted); text-decoration: none; text-align: left; background: none; border: 0; cursor: pointer;
  border-radius: 4px; outline: none;
  transition: color .25s ease, transform .35s cubic-bezier(.16,1,.3,1);
}
.dhf-link::after {
  content: ""; position: absolute; left: 0; right: 0; bottom: 1px; height: 1.5px; border-radius: 2px;
  background: var(--dhf-accent); transform: scaleX(0); transform-origin: 100% 50%;
  transition: transform .4s cubic-bezier(.16,1,.3,1);
}
.dhf-link:hover { color: var(--dhf-ink); transform: translateX(2px); }
.dhf-link:hover::after { transform: scaleX(1); transform-origin: 0 50%; }
.dhf-sub { display: block; font-size: 12px; color: var(--dhf-muted); opacity: .8; }
.dhf-rule {
  height: 1px; margin: clamp(24px, 3.4vw, 34px) 0 clamp(16px, 2vw, 18px); background: var(--dhf-line);
  transform: scaleX(0); transform-origin: 0 50%; transition: transform 1.2s cubic-bezier(.16,1,.3,1) .7s;
}
.dhf-in .dhf-rule { transform: none; }
.dhf-bar { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.dhf-bar p { margin: 0; font-size: 13px; color: var(--dhf-muted); }
.dhf-social { display: flex; gap: 10px; margin: 0; padding: 0; list-style: none; }
.dhf-social a {
  display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%;
  color: var(--dhf-ink); border: 1px solid var(--dhf-line); background: rgba(255,255,255,.04); outline: none;
  transition: background .3s ease, color .3s ease, border-color .3s ease, transform .45s cubic-bezier(.34,1.56,.64,1);
}
.dhf-social a:hover {
  background: var(--dhf-accent); color: var(--dhf-accent-ink); border-color: var(--dhf-accent); transform: translateY(-3px);
}
.dhf-social a:active { transform: translateY(0) scale(.94); }
.dhf-link:focus-visible, .dhf-brand:focus-visible, .dhf-social a:focus-visible, .dhf-hit:focus-visible {
  outline: 2px solid var(--dhf-accent); outline-offset: 3px;
}
.dhf-spacer { position: relative; z-index: 1; pointer-events: none; }

.dhf-hit {
  position: absolute; left: 0; top: 0; z-index: 3; padding: 0; margin: 0; border: 0; border-radius: 14px;
  background: transparent; cursor: pointer; visibility: hidden; -webkit-tap-highlight-color: transparent;
}
/* o balão de história em quadrinhos: branco, contorno escuro, cada BEEP pula na sua vez */
.dhf-bubble {
  position: absolute; left: 0; top: 0; z-index: 4; pointer-events: none; opacity: 0;
  transform: translate(-50%, -100%); display: flex; gap: .3em; padding: 7px 14px 8px; border-radius: 16px;
  background: #fff; color: var(--dhf-card); border: 2.5px solid var(--dhf-card);
  font-weight: 900; font-size: clamp(14px, 1.25vw, 18px); line-height: 1; letter-spacing: .03em;
  box-shadow: 3px 4px 0 var(--dhf-card), 0 14px 26px -12px rgba(10, 40, 20, .55); white-space: nowrap;
}
.dhf-beep { display: inline-block; transform-origin: 50% 80%; }
.dhf-beep:last-child { color: #d6a800; -webkit-text-stroke: .5px var(--dhf-card); }
.dhf-bubble::after {
  content: ""; position: absolute; left: 50%; bottom: -8px; width: 13px; height: 13px; margin-left: -6.5px;
  background: #fff; border-right: 2.5px solid var(--dhf-card); border-bottom: 2.5px solid var(--dhf-card);
  transform: rotate(45deg); border-radius: 0 0 3px 0;
}

@media (max-width: 760px) {
  /* no celular a paisagem vira uma faixa embaixo do cartão, enquadrada no horizonte com a loja */
  .dhf-root { grid-template-rows: auto minmax(420px, 1fr); }
  .dhf-scene { top: auto; height: var(--dhf-scene-h); }
  .dhf-top { flex-direction: column; }
  .dhf-cols { grid-template-columns: repeat(2, minmax(0, 1fr)); width: 100%; }
  .dhf-bar { flex-direction: column-reverse; align-items: flex-start; }
}

@media (prefers-reduced-motion: reduce) {
  .dhf-layer, .dhf-card, .dhf-r, .dhf-rule, .dhf-shrub, .dhf-glow, .dhf-clouds, .dhf-link, .dhf-link::after, .dhf-social a {
    transition: none !important;
  }
}
`;
