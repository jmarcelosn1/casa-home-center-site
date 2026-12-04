import type { ReactNode } from "react";
import type { LocalId } from "@/data/pisos";

/*
  Os cinco ambientes do simulador (sala, quarto, cozinha, banheiro, área externa), desenhados em SVG
  no mesmo quadro de 1600 × 1100: a parede vai de y 0 a 480 (onde começa o piso) e os móveis ficam
  por cima do piso. A parede aceita qualquer cor de tinta: a cor vai chapada e a luz por cima
  (textura de tinta, sombra do teto e dos cantos, claridade no meio), então um vinho fica vinho e um
  branco fica branco, os dois com cara de parede. Cada cena diz onde os móveis encostam no chão
  (para o reflexo no piso polido) e onde fica a janela (para a luz no piso).
*/
export type Cena = {
  parede: ReactNode;
  moveis: ReactNode;
  sombras?: ReactNode;
  /** O que reflete no piso e a linha (y) onde encosta no chão. */
  reflexos: { base: number; no: ReactNode }[];
  /** Começo e fim da janela (x), para a luz e o reflexo no piso. */
  janela?: [number, number];
  /** Força da sombra do piso junto da parede (área externa quase não tem). */
  sombraParede: number;
};

const MADEIRA = "#a77b52";
const GRAFITE = "#2a2c30";

/** Degradês e filtros que todas as cenas usam. */
function Comuns({ uid }: { uid: string }) {
  return (
    <defs>
      {/* volume: claro em cima, escuro embaixo, para qualquer forma */}
      <linearGradient id={`${uid}-vol`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
        <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.22" />
      </linearGradient>
      <linearGradient id={`${uid}-teto`} x1="0" y1="0" x2="0" y2="480" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#000" stopOpacity="0.26" />
        <stop offset="0.32" stopColor="#000" stopOpacity="0" />
        <stop offset="0.86" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.12" />
      </linearGradient>
      <linearGradient id={`${uid}-lados`} x1="0" y1="0" x2="1600" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#000" stopOpacity="0.22" />
        <stop offset="0.2" stopColor="#000" stopOpacity="0" />
        <stop offset="0.8" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.2" />
      </linearGradient>
      <radialGradient id={`${uid}-claro`} cx="800" cy="120" r="760" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#fff8ea" stopOpacity="0.2" />
        <stop offset="1" stopColor="#fff8ea" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${uid}-ceu`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#bcdcef" />
        <stop offset="0.7" stopColor="#e9f3f6" />
        <stop offset="1" stopColor="#fdf6e3" />
      </linearGradient>
      {/* grão da tinta acrílica */}
      <filter id={`${uid}-grao`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5" />
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.7 0 0 0 -0.3" />
      </filter>
      {/* claridade de lâmpada acesa */}
      <radialGradient id={`${uid}-brilho`}>
        <stop offset="0" stopColor="#fff3c4" stopOpacity="0.55" />
        <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/** Parede pintada: a cor da tinta e a luz do cômodo por cima. */
function Pintura({
  uid,
  cor,
  x = 0,
  y = 0,
  w = 1600,
  h = 480,
}: {
  uid: string;
  cor: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
}) {
  const r = { x, y, width: w, height: h };
  return (
    <>
      <rect {...r} fill={cor} />
      <rect {...r} fill="#000" filter={`url(#${uid}-grao)`} opacity="0.13" />
      <rect {...r} fill={`url(#${uid}-claro)`} />
      <rect {...r} fill={`url(#${uid}-teto)`} />
      <rect {...r} fill={`url(#${uid}-lados)`} />
    </>
  );
}

/** Caixa com volume (luz em cima, sombra embaixo). */
function Caixa({
  uid,
  cor,
  rx = 0,
  ...r
}: {
  uid: string;
  cor: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rx?: number;
  transform?: string;
}) {
  return (
    <>
      <rect {...r} rx={rx} fill={cor} />
      <rect {...r} rx={rx} fill={`url(#${uid}-vol)`} />
    </>
  );
}

function Janela({ uid, x, y, w, h }: { uid: string; x: number; y: number; w: number; h: number }) {
  return (
    <>
      <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} fill="#000" opacity="0.08" />
      <rect x={x} y={y} width={w} height={h} fill="#3a3d42" />
      <rect x={x + 14} y={y + 14} width={w - 28} height={h - 28} fill={`url(#${uid}-ceu)`} />
      <path
        d={`M${x + 14} ${y + h - 14} L${x + w * 0.42} ${y + 14} L${x + w * 0.62} ${y + 14} L${x + 40} ${y + h - 14} Z`}
        fill="#fff"
        opacity="0.25"
      />
      <rect x={x + w / 2 - 4} y={y + 14} width="8" height={h - 28} fill="#3a3d42" />
      <rect x={x - 10} y={y + h - 2} width={w + 20} height="12" fill="#e4ded3" />
      <rect x={x - 10} y={y + h + 10} width={w + 20} height="4" fill="#000" opacity="0.12" />
    </>
  );
}

function Friso() {
  return (
    <>
      <rect y="0" width="1600" height="12" fill="#f4f1eb" />
      <rect y="12" width="1600" height="3" fill="#000" opacity="0.08" />
      <rect y="450" width="1600" height="30" fill="#f7f4ee" />
      <rect y="450" width="1600" height="3" fill="#000" opacity="0.1" />
      <rect y="452" width="1600" height="6" fill="#fff" opacity="0.6" />
    </>
  );
}

/** Quadro na parede: x, y é o canto de cima. */
function Quadro({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <>
      <rect x={x + 8} y={y + 10} width={w} height={h} fill="#000" opacity="0.14" />
      <rect x={x} y={y} width={w} height={h} fill={GRAFITE} />
      <rect x={x + 12} y={y + 12} width={w - 24} height={h - 24} fill="#f3eee5" />
      <circle cx={x + w * 0.42} cy={y + h * 0.38} r={Math.min(w, h) * 0.16} fill="#d9a21b" />
      <path
        d={`M${x + 12} ${y + h - 12} L${x + 12} ${y + h * 0.66} Q${x + w * 0.5} ${y + h * 0.42} ${x + w - 12} ${y + h * 0.62} L${x + w - 12} ${y + h - 12} Z`}
        fill="#c46a45"
      />
      <path
        d={`M${x + 12} ${y + h - 12} L${x + 12} ${y + h * 0.8} Q${x + w * 0.55} ${y + h * 0.66} ${x + w - 12} ${y + h * 0.82} L${x + w - 12} ${y + h - 12} Z`}
        fill="#2a6f6a"
        opacity="0.85"
      />
    </>
  );
}

/** Vaso com planta: x é o centro, base é onde o vaso toca o chão. */
function Planta({
  x,
  base,
  s = 1,
  vaso = "#c8b497",
}: {
  x: number;
  base: number;
  s?: number;
  vaso?: string;
}) {
  const t = (n: number) => n * s;
  const folha = (dx: number, dy: number, rx: number, ry: number, rot: number, cor: string) => (
    <ellipse
      cx={x + t(dx)}
      cy={base - t(dy)}
      rx={t(rx)}
      ry={t(ry)}
      fill={cor}
      transform={`rotate(${rot} ${x + t(dx)} ${base - t(dy)})`}
    />
  );
  return (
    <g>
      {folha(-52, 140, 18, 56, -50, "#3d6f45")}
      {folha(52, 146, 18, 56, 48, "#3d6f45")}
      {folha(-28, 176, 22, 74, -24, "#4e8a55")}
      {folha(26, 186, 22, 80, 20, "#4e8a55")}
      {folha(0, 206, 20, 88, 0, "#5a9a60")}
      {folha(-12, 200, 6, 70, -6, "#6fae6f")}
      <path
        d={`M${x - t(54)} ${base - t(96)} L${x + t(54)} ${base - t(96)} L${x + t(40)} ${base} L${x - t(40)} ${base} Z`}
        fill={vaso}
      />
      <path
        d={`M${x + t(14)} ${base - t(96)} L${x + t(54)} ${base - t(96)} L${x + t(40)} ${base} L${x + t(10)} ${base} Z`}
        fill="#000"
        opacity="0.12"
      />
      <rect x={x - t(58)} y={base - t(100)} width={t(116)} height={t(10)} rx={t(3)} fill={vaso} />
    </g>
  );
}

/* ---------- sala ---------- */

function MoveisSala({ uid }: { uid: string }) {
  return (
    <>
      <rect x="150" y="300" width="8" height="300" fill={GRAFITE} />
      <path d="M96 304 Q154 232 212 304 Z" fill={GRAFITE} />
      <ellipse cx="154" cy="320" rx="120" ry="90" fill={`url(#${uid}-brilho)`} />
      <ellipse cx="154" cy="602" rx="42" ry="7" fill={GRAFITE} />
      <rect x="296" y="586" width="14" height="22" rx="3" fill="#3b2f25" />
      <rect x="830" y="586" width="14" height="22" rx="3" fill="#3b2f25" />
      <Caixa uid={uid} cor="#55636b" x={278} y={364} width={584} height={136} rx={34} />
      <Caixa uid={uid} cor="#62727b" x={300} y={388} width={262} height={100} rx={26} />
      <Caixa uid={uid} cor="#62727b" x={578} y={388} width={262} height={100} rx={26} />
      <Caixa
        uid={uid}
        cor="#ffd404"
        x={330}
        y={420}
        width={90}
        height={70}
        rx={16}
        transform="rotate(-8 375 455)"
      />
      <Caixa
        uid={uid}
        cor="#e9e2d4"
        x={720}
        y={424}
        width={86}
        height={66}
        rx={16}
        transform="rotate(7 763 457)"
      />
      <Caixa uid={uid} cor="#4b5860" x={262} y={474} width={616} height={114} rx={26} />
      <rect x="282" y="480" width="576" height="10" rx="5" fill="#fff" opacity="0.1" />
      <Caixa uid={uid} cor="#55636b" x={232} y={428} width={78} height={166} rx={30} />
      <Caixa uid={uid} cor="#55636b" x={830} y={428} width={78} height={166} rx={30} />
      <Planta x={1290} base={616} />
    </>
  );
}

function sala(uid: string, parede = "#e6dfd3"): Cena {
  return {
    parede: (
      <>
        <Comuns uid={uid} />
        <Pintura uid={uid} cor={parede} />
        <Janela uid={uid} x={1110} y={60} w={340} h={350} />
        <Quadro x={470} y={150} w={200} h={150} />
        <Friso />
      </>
    ),
    moveis: <MoveisSala uid={uid} />,
    sombras: (
      <>
        <ellipse cx="570" cy="440" rx="330" ry="70" fill="#000" opacity="0.2" />
        <ellipse cx="570" cy="604" rx="350" ry="20" fill="#000" opacity="0.34" />
        <ellipse cx="1290" cy="616" rx="70" ry="9" fill="#000" opacity="0.34" />
        <ellipse cx="1290" cy="470" rx="80" ry="60" fill="#000" opacity="0.12" />
      </>
    ),
    reflexos: [{ base: 606, no: <MoveisSala uid={uid} /> }],
    janela: [1110, 1450],
    sombraParede: 1,
  };
}

/* ---------- quarto ---------- */

function Criado({ uid, x }: { uid: string; x: number }) {
  return (
    <>
      <Caixa uid={uid} cor={MADEIRA} x={x - 55} y={372} width={110} height={108} rx={4} />
      <rect x={x - 55} y="420" width="110" height="3" fill="#000" opacity="0.2" />
      <circle cx={x} cy="398" r="5" fill="#5a4330" />
      <circle cx={x} cy="448" r="5" fill="#5a4330" />
    </>
  );
}

function Abajur({ uid, x }: { uid: string; x: number }) {
  return (
    <>
      <ellipse cx={x} cy="306" rx="110" ry="80" fill={`url(#${uid}-brilho)`} />
      <rect x={x - 7} y="330" width="14" height="42" fill={GRAFITE} />
      <path d={`M${x - 42} 332 L${x + 42} 332 L${x + 30} 280 L${x - 30} 280 Z`} fill="#f4ead6" />
      <path d={`M${x + 10} 332 L${x + 42} 332 L${x + 30} 280 L${x + 6} 280 Z`} fill="#000" opacity="0.06" />
    </>
  );
}

function FrenteCama() {
  return (
    <>
      <rect x="470" y="600" width="660" height="74" fill="#d8d0c3" />
      <rect x="470" y="600" width="660" height="8" fill="#000" opacity="0.08" />
      {[560, 700, 860, 1010].map((x) => (
        <path
          key={x}
          d={`M${x} 610 Q${x + 12} 640 ${x - 4} 672`}
          stroke="#000"
          strokeOpacity="0.07"
          strokeWidth="5"
          fill="none"
        />
      ))}
      <rect x="486" y="672" width="628" height="22" fill="#8b6f5a" />
    </>
  );
}

function MoveisQuarto({ uid }: { uid: string }) {
  return (
    <>
      <Criado uid={uid} x={440} />
      <Criado uid={uid} x={1160} />
      <Abajur uid={uid} x={440} />
      <Abajur uid={uid} x={1160} />
      <Caixa uid={uid} cor="#b9a58e" x={520} y={236} width={560} height={254} rx={24} />
      {[600, 680, 760, 840, 920, 1000].map((x) => (
        <line key={x} x1={x} y1="252" x2={x} y2="430" stroke="#000" strokeOpacity="0.1" strokeWidth="3" />
      ))}
      <path d="M540 430 L1060 430 L1130 600 L470 600 Z" fill="#f1ede6" />
      <Caixa uid={uid} cor="#fbf9f5" x={575} y={392} width={215} height={72} rx={26} />
      <Caixa uid={uid} cor="#fbf9f5" x={810} y={392} width={215} height={72} rx={26} />
      <Caixa
        uid={uid}
        cor="#2a9d8f"
        x={640}
        y={430}
        width={120}
        height={52}
        rx={18}
        transform="rotate(-5 700 456)"
      />
      <Caixa
        uid={uid}
        cor="#ffd404"
        x={840}
        y={432}
        width={120}
        height={50}
        rx={18}
        transform="rotate(6 900 457)"
      />
      <path d="M522 484 L1078 484 L1130 600 L470 600 Z" fill="#e2dbcf" />
      <path d="M560 500 Q800 520 1060 500" stroke="#000" strokeOpacity="0.06" strokeWidth="6" fill="none" />
      <path d="M494 542 L1106 542 L1124 586 L476 586 Z" fill="#d9a21b" opacity="0.92" />
      <path d="M494 542 L1106 542 L1110 552 L490 552 Z" fill="#fff" opacity="0.18" />
      <FrenteCama />
      <rect x="496" y="694" width="16" height="12" fill="#5a4330" />
      <rect x="1088" y="694" width="16" height="12" fill="#5a4330" />
    </>
  );
}

function quarto(uid: string, parede = "#d9ddd0"): Cena {
  return {
    parede: (
      <>
        <Comuns uid={uid} />
        <Pintura uid={uid} cor={parede} />
        <Janela uid={uid} x={110} y={70} w={260} h={320} />
        <rect x="64" y="34" width="360" height="8" rx="4" fill={GRAFITE} />
        <rect x="58" y="40" width="70" height="404" fill="#efe9de" />
        <rect x="352" y="40" width="70" height="404" fill="#efe9de" />
        {[78, 100, 118, 372, 394, 412].map((x) => (
          <line key={x} x1={x} y1="44" x2={x} y2="440" stroke="#000" strokeOpacity="0.07" strokeWidth="4" />
        ))}
        <Quadro x={1290} y={110} w={180} h={210} />
        <Friso />
      </>
    ),
    moveis: <MoveisQuarto uid={uid} />,
    sombras: (
      <>
        <ellipse cx="800" cy="420" rx="330" ry="80" fill="#000" opacity="0.16" />
        <ellipse cx="800" cy="702" rx="360" ry="16" fill="#000" opacity="0.3" />
        <ellipse cx="440" cy="482" rx="62" ry="6" fill="#000" opacity="0.28" />
        <ellipse cx="1160" cy="482" rx="62" ry="6" fill="#000" opacity="0.28" />
      </>
    ),
    reflexos: [
      { base: 694, no: <FrenteCama /> },
      {
        base: 480,
        no: (
          <>
            <Criado uid={uid} x={440} />
            <Criado uid={uid} x={1160} />
          </>
        ),
      },
    ],
    janela: [110, 370],
    sombraParede: 1,
  };
}

/* ---------- cozinha ---------- */

function Balcao({ uid }: { uid: string }) {
  const portas = Array.from({ length: 8 }, (_, i) => 140 + i * (1300 / 8));
  return (
    <>
      <Caixa uid={uid} cor="#34373c" x={140} y={334} width={1300} height={146} />
      {portas.slice(1).map((x) => (
        <line key={x} x1={x} y1="340" x2={x} y2="466" stroke="#000" strokeOpacity="0.4" strokeWidth="3" />
      ))}
      {portas.map((x) => (
        <rect key={x} x={x + 1300 / 16 - 30} y="350" width="60" height="6" rx="3" fill="#c3c6c9" />
      ))}
      <rect x="140" y="466" width="1300" height="14" fill="#1f2124" />
      <Caixa uid={uid} cor="#cfd2d4" x={1460} y={20} width={160} height={460} rx={6} />
      <rect x="1460" y="190" width="160" height="4" fill="#000" opacity="0.15" />
      <rect x="1478" y="96" width="8" height="80" rx="4" fill="#8f9498" />
      <rect x="1478" y="214" width="8" height="120" rx="4" fill="#8f9498" />
    </>
  );
}

function Banquinho({ x }: { x: number }) {
  return (
    <>
      <line x1={x - 34} y1="478" x2={x - 44} y2="604" stroke={GRAFITE} strokeWidth="8" />
      <line x1={x + 34} y1="478" x2={x + 44} y2="604" stroke={GRAFITE} strokeWidth="8" />
      <line x1={x - 38} y1="550" x2={x + 38} y2="550" stroke={GRAFITE} strokeWidth="6" />
      <rect x={x - 58} y="466" width="116" height="12" fill="#8a6440" />
      <ellipse cx={x} cy="466" rx="58" ry="16" fill={MADEIRA} />
      <ellipse cx={x - 10} cy="462" rx="34" ry="7" fill="#fff" opacity="0.18" />
    </>
  );
}

function cozinha(uid: string, parede = "#eeebe5"): Cena {
  return {
    parede: (
      <>
        <Comuns uid={uid} />
        <defs>
          <pattern id={`${uid}-metro`} width="60" height="40" patternUnits="userSpaceOnUse">
            <rect width="60" height="40" fill="#f8f7f3" />
            <rect width="60" height="20" fill="#fff" opacity="0.5" />
            <path d="M0 1H60M0 21H60M1 0V20M31 20V40" stroke="#d6d2ca" strokeWidth="2" />
          </pattern>
        </defs>
        <Pintura uid={uid} cor={parede} />
        <rect x="140" y="232" width="1300" height="90" fill={`url(#${uid}-metro)`} />
        <rect x="140" y="232" width="1300" height="90" fill={`url(#${uid}-teto)`} opacity="0.6" />
        <Janela uid={uid} x={690} y={56} w={220} h={176} />
        <Caixa uid={uid} cor={MADEIRA} x={140} y={30} width={520} height={192} />
        {[270, 400, 530].map((x) => (
          <line key={x} x1={x} y1="36" x2={x} y2="216" stroke="#000" strokeOpacity="0.22" strokeWidth="3" />
        ))}
        {[205, 335, 465, 595].map((x) => (
          <rect key={x} x={x - 26} y="200" width="52" height="6" rx="3" fill={GRAFITE} />
        ))}
        <Caixa uid={uid} cor={MADEIRA} x={940} y={30} width={150} height={192} />
        <Caixa uid={uid} cor={MADEIRA} x={1270} y={30} width={170} height={192} />
        <rect x="989" y="200" width="52" height="6" rx="3" fill={GRAFITE} />
        <rect x="1329" y="200" width="52" height="6" rx="3" fill={GRAFITE} />
        <rect x="140" y="222" width="1300" height="10" fill="#000" opacity="0.12" />
        <rect x="1160" y="0" width="40" height="96" fill="#b9bcbf" />
        <path d="M1104 172 L1256 172 L1230 96 L1130 96 Z" fill="#c4c7ca" />
        <path d="M1104 172 L1180 172 L1180 96 L1130 96 Z" fill="#fff" opacity="0.2" />
        <rect x="1104" y="168" width="152" height="8" fill="#9ea2a6" />
        <rect x="130" y="318" width="1320" height="18" fill="#ece8e1" />
        <rect x="130" y="318" width="1320" height="4" fill="#fff" opacity="0.7" />
        <rect x="130" y="334" width="1320" height="4" fill="#000" opacity="0.14" />
        <rect x="730" y="314" width="140" height="6" rx="3" fill="#7d8287" />
        <path
          d="M800 316 L800 266 Q800 252 816 252 L842 252 L842 266"
          stroke="#9aa0a6"
          strokeWidth="8"
          fill="none"
        />
        <rect x="1110" y="312" width="140" height="6" rx="2" fill="#1f2124" />
        <ellipse cx="420" cy="306" rx="54" ry="16" fill="#e9e2d4" />
        {[392, 418, 444, 406, 432].map((x, i) => (
          <circle key={x} cx={x} cy={i < 3 ? 300 : 286} r="15" fill="#ffd404" />
        ))}
        <Planta x={560} base={318} s={0.42} vaso="#e9e2d4" />
        <Caixa uid={uid} cor="#c79a6a" x={236} y={246} width={70} height={72} rx={10} />
      </>
    ),
    moveis: (
      <>
        <Balcao uid={uid} />
        <Banquinho x={430} />
        <Banquinho x={620} />
      </>
    ),
    sombras: (
      <>
        <ellipse cx="430" cy="606" rx="64" ry="8" fill="#000" opacity="0.28" />
        <ellipse cx="620" cy="606" rx="64" ry="8" fill="#000" opacity="0.28" />
      </>
    ),
    reflexos: [
      { base: 480, no: <Balcao uid={uid} /> },
      {
        base: 604,
        no: (
          <>
            <Banquinho x={430} />
            <Banquinho x={620} />
          </>
        ),
      },
    ],
    janela: [690, 910],
    sombraParede: 1,
  };
}

/* ---------- banheiro ---------- */

function Vaso() {
  return (
    <>
      <rect
        x="770"
        y="300"
        width="124"
        height="104"
        rx="12"
        fill="#fbfbfa"
        stroke="#d9dbdb"
        strokeWidth="3"
      />
      <rect x="814" y="290" width="36" height="12" rx="4" fill="#c9cdcf" />
      <path
        d="M756 404 L908 404 Q910 470 866 500 L856 562 L808 562 L798 500 Q754 470 756 404 Z"
        fill="#fbfbfa"
        stroke="#d9dbdb"
        strokeWidth="3"
      />
      <path
        d="M866 500 L856 562 L840 562 L848 500 Q884 470 890 420 L908 404 Q910 470 866 500 Z"
        fill="#000"
        opacity="0.06"
      />
      <ellipse cx="832" cy="408" rx="74" ry="10" fill="#eceeee" />
    </>
  );
}

function banheiro(uid: string, parede = "#e4e6e2"): Cena {
  return {
    parede: (
      <>
        <Comuns uid={uid} />
        <defs>
          <pattern id={`${uid}-az`} width="160" height="80" patternUnits="userSpaceOnUse">
            <rect width="160" height="80" fill="#eef0ef" />
            <rect width="160" height="40" fill="#fff" opacity="0.35" />
            <path d="M0 1H160M1 0V80" stroke="#d2d6d5" strokeWidth="2" />
          </pattern>
          <pattern id={`${uid}-verde`} width="26" height="64" patternUnits="userSpaceOnUse">
            <rect width="26" height="64" fill="#7fa79a" />
            <rect width="10" height="64" fill="#fff" opacity="0.08" />
            <path d="M0 1H26M1 0V64" stroke="#6a9285" strokeWidth="2" />
          </pattern>
          <linearGradient id={`${uid}-espelho`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#eef4f5" />
            <stop offset="1" stopColor="#c7d3d6" />
          </linearGradient>
        </defs>
        <Pintura uid={uid} cor={parede} w={1060} h={226} />
        <rect y="226" width="1060" height="254" fill={`url(#${uid}-az)`} />
        <rect x="1520" width="80" height="480" fill={`url(#${uid}-az)`} />
        <rect x="1060" width="460" height="480" fill={`url(#${uid}-verde)`} />
        <rect width="1600" height="480" fill={`url(#${uid}-lados)`} />
        <rect y="222" width="1060" height="6" fill="#d2d6d5" />
        <rect
          x="1190"
          y="36"
          width="200"
          height="80"
          rx="4"
          fill="#f4f8f9"
          stroke="#3a3d42"
          strokeWidth="8"
        />
        <path
          d="M1300 40 L1300 120 Q1300 132 1288 132 L1270 132"
          stroke="#9aa0a6"
          strokeWidth="8"
          fill="none"
        />
        <ellipse cx="1262" cy="138" rx="34" ry="10" fill="#9aa0a6" />
        <rect x="1440" y="250" width="12" height="80" rx="6" fill="#9aa0a6" />
        <rect x="350" y="72" width="280" height="220" rx="110" fill="#000" opacity="0.12" />
        <rect x="340" y="60" width="280" height="220" rx="110" fill={`url(#${uid}-espelho)`} />
        <rect x="340" y="60" width="280" height="220" rx="110" fill="none" stroke={GRAFITE} strokeWidth="8" />
        <path d="M400 90 L452 90 L400 160 Z" fill="#fff" opacity="0.5" />
        <path d="M480 288 L480 300 Q480 306 486 306 L500 306" stroke="#9aa0a6" strokeWidth="7" fill="none" />
        <ellipse cx="480" cy="322" rx="92" ry="14" fill="#fff" stroke="#d9dbdb" strokeWidth="3" />
        <rect x="270" y="330" width="420" height="16" fill="#f3f1ec" />
        <Caixa uid={uid} cor={MADEIRA} x={280} y={346} width={400} height={88} rx={4} />
        <rect x="280" y="388" width="400" height="3" fill="#000" opacity="0.18" />
        <rect x="140" y="140" width="14" height="14" rx="7" fill="#9aa0a6" />
        <path d="M118 150 L176 150 L184 330 L110 330 Z" fill="#ffd404" />
        <path d="M118 150 L176 150 L178 196 L116 196 Z" fill="#000" opacity="0.08" />
        <Planta x={832} base={290} s={0.32} vaso="#e9e2d4" />
      </>
    ),
    moveis: (
      <>
        <Vaso />
        <rect
          x="1050"
          y="20"
          width="460"
          height="560"
          fill="#cfe6ee"
          opacity="0.2"
          stroke="#9aa7ad"
          strokeWidth="5"
        />
        <line x1="1110" y1="40" x2="1180" y2="160" stroke="#fff" strokeOpacity="0.45" strokeWidth="10" />
        <line x1="1140" y1="40" x2="1170" y2="92" stroke="#fff" strokeOpacity="0.3" strokeWidth="5" />
      </>
    ),
    sombras: (
      <>
        <ellipse cx="480" cy="490" rx="220" ry="10" fill="#000" opacity="0.22" />
        <ellipse cx="832" cy="564" rx="60" ry="8" fill="#000" opacity="0.3" />
      </>
    ),
    reflexos: [{ base: 562, no: <Vaso /> }],
    janela: [1190, 1390],
    sombraParede: 0.9,
  };
}

/* ---------- área externa ---------- */

function SofaExterno({ uid }: { uid: string }) {
  return (
    <>
      <Caixa uid={uid} cor="#8a6a4a" x={380} y={396} width={640} height={130} rx={10} />
      {Array.from({ length: 15 }, (_, i) => 420 + i * 40).map((x) => (
        <line key={x} x1={x} y1="402" x2={x} y2="520" stroke="#6f5338" strokeWidth="5" />
      ))}
      <Caixa uid={uid} cor="#f1ede4" x={410} y={410} width={280} height={100} rx={24} />
      <Caixa uid={uid} cor="#f1ede4" x={710} y={410} width={280} height={100} rx={24} />
      <Caixa
        uid={uid}
        cor="#ffd404"
        x={450}
        y={440}
        width={90}
        height={70}
        rx={16}
        transform="rotate(-6 495 475)"
      />
      <Caixa
        uid={uid}
        cor="#2a9d8f"
        x={860}
        y={444}
        width={86}
        height={66}
        rx={16}
        transform="rotate(7 903 477)"
      />
      <Caixa uid={uid} cor="#8a6a4a" x={370} y={520} width={660} height={72} rx={8} />
      <Caixa uid={uid} cor="#f7f3ea" x={384} y={496} width={632} height={46} rx={14} />
      <Caixa uid={uid} cor="#7a5c3f" x={350} y={450} width={50} height={150} rx={10} />
      <Caixa uid={uid} cor="#7a5c3f" x={1000} y={450} width={50} height={150} rx={10} />
      <rect x="368" y="596" width="16" height="16" fill="#5a4330" />
      <rect x="1016" y="596" width="16" height="16" fill="#5a4330" />
    </>
  );
}

function externa(uid: string, parede = "#e9dfcf"): Cena {
  return {
    parede: (
      <>
        <Comuns uid={uid} />
        <defs>
          <radialGradient id={`${uid}-sol`} cx="1320" cy="80" r="260" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fffbe6" stopOpacity="0.95" />
            <stop offset="1" stopColor="#fffbe6" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-ceuAberto`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7fc0ea" />
            <stop offset="1" stopColor="#e3f2f8" />
          </linearGradient>
        </defs>
        <rect width="1600" height="480" fill={`url(#${uid}-ceuAberto)`} />
        <rect width="1600" height="480" fill={`url(#${uid}-sol)`} />
        <g fill="#fff" opacity="0.8">
          <ellipse cx="380" cy="90" rx="90" ry="22" />
          <ellipse cx="440" cy="78" rx="60" ry="24" />
          <ellipse cx="900" cy="130" rx="70" ry="16" />
        </g>
        <g fill="#6e9f5e">
          <ellipse cx="160" cy="250" rx="190" ry="120" />
          <ellipse cx="520" cy="290" rx="170" ry="90" />
          <ellipse cx="1480" cy="260" rx="200" ry="120" />
        </g>
        <g fill="#5a8a4d">
          <ellipse cx="320" cy="300" rx="160" ry="80" />
          <ellipse cx="1240" cy="300" rx="180" ry="80" />
        </g>
        <Pintura uid={uid} cor={parede} y={300} h={180} />
        <rect y="288" width="1600" height="16" fill="#d6cbb9" />
        <rect y="288" width="1600" height="4" fill="#fff" opacity="0.5" />
        <rect y="304" width="1600" height="8" fill="#000" opacity="0.12" />
        <g fill="#4e8a55">
          {Array.from({ length: 16 }, (_, i) => i * 106 + 40).map((x, i) => (
            <ellipse key={x} cx={x} cy={i % 2 ? 452 : 446} rx="74" ry="40" />
          ))}
        </g>
        <g fill="#5f9e62">
          {Array.from({ length: 16 }, (_, i) => i * 106 + 70).map((x) => (
            <ellipse key={x} cx={x} cy="438" rx="34" ry="18" />
          ))}
        </g>
      </>
    ),
    moveis: (
      <>
        <rect x="1196" y="150" width="8" height="490" fill="#4a4a4a" />
        <ellipse cx="1200" cy="640" rx="48" ry="10" fill="#3a3a3a" />
        <SofaExterno uid={uid} />
        <path
          d="M960 262 Q1200 92 1440 262 Q1380 284 1320 264 Q1260 284 1200 264 Q1140 284 1080 264 Q1020 284 960 262 Z"
          fill="#ffd404"
        />
        <path d="M1200 140 L1080 264 Q1140 284 1200 264 Z" fill="#fff" opacity="0.35" />
        <path d="M1200 140 L1320 264 Q1380 284 1440 262 Z" fill="#fff" opacity="0.35" />
        <path d="M960 262 Q1200 92 1440 262 Q1200 200 960 262 Z" fill="#000" opacity="0.06" />
        <rect x="1080" y="540" width="80" height="10" rx="4" fill={GRAFITE} />
        <rect x="1116" y="550" width="8" height="72" fill={GRAFITE} />
        <rect x="1104" y="518" width="20" height="24" rx="4" fill="#e9765e" />
        <Planta x={190} base={660} s={1.45} />
        <Planta x={1460} base={650} s={1.2} vaso="#b9a58e" />
      </>
    ),
    sombras: (
      <>
        <ellipse cx="1200" cy="720" rx="300" ry="44" fill="#000" opacity="0.2" />
        <ellipse cx="700" cy="614" rx="360" ry="18" fill="#000" opacity="0.34" />
        <ellipse cx="190" cy="664" rx="90" ry="10" fill="#000" opacity="0.34" />
        <ellipse cx="1460" cy="654" rx="74" ry="9" fill="#000" opacity="0.34" />
      </>
    ),
    reflexos: [{ base: 612, no: <SofaExterno uid={uid} /> }],
    sombraParede: 0.25,
  };
}

/** Cada cômodo recebe o id único do quadro e, se houver, a cor da tinta da parede. */
export const CENAS: Record<LocalId, (uid: string, parede?: string) => Cena> = {
  sala,
  quarto,
  cozinha,
  banheiro,
  externa,
};
