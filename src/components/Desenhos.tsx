import type { ReactNode } from "react";

/*
  Um desenho para cada subcategoria da busca, no mesmo traço da sala da Fábrica de Cores:
  formas chapadas, sombra no chão e as cores da casa (amarelo, carvão, madeira, cimento).
  Todos em 400×300 (o 4:3 dos cartões). A chave é o id da subcategoria em src/data/categorias.ts.
*/

const C = {
  carvao: "#2a2c30",
  preto: "#1b1b1d",
  amarelo: "#ffd404",
  amareloEsc: "#e0b800",
  areia: "#d6d1c7",
  cinza: "#b9b4aa",
  cinzaEsc: "#8e8a82",
  branco: "#fbfaf7",
  brancoSom: "#e9e6df",
  madeira: "#a8784b",
  madeiraEsc: "#7a5532",
  tijolo: "#c4673f",
  tijoloEsc: "#9e4f2f",
  azul: "#2d6cb5",
  azulEsc: "#1f4f87",
  azulClaro: "#8ec1e3",
  verde: "#4e8a55",
  verdeEsc: "#3d6f45",
  cromo: "#c9cdd2",
  cromoEsc: "#8f959c",
  vermelho: "#c0302b",
  pvc: "#9a5b2f",
  pvcClaro: "#b8743f",
};

const sombra = (cx = 200, rx = 130) => (
  <ellipse cx={cx} cy="262" rx={rx} ry="11" fill="#000" opacity="0.14" />
);
const fonte = { fontFamily: "'Archivo Variable', Archivo, sans-serif", fontWeight: 800 } as const;

const DESENHOS: Record<string, { fundo: string; arte: ReactNode }> = {
  // ---------- tintas ----------
  tintas: {
    fundo: "#eef0f5",
    arte: (
      <>
        {sombra(210, 140)}
        <rect x="104" y="104" width="140" height="150" rx="12" fill={C.branco} />
        <ellipse cx="174" cy="104" rx="70" ry="15" fill={C.brancoSom} />
        <rect x="104" y="150" width="140" height="58" fill="#2c55a0" />
        <rect x="104" y="150" width="140" height="10" fill={C.amarelo} />
        <path d="M110 102 Q174 30 238 102" stroke={C.cinzaEsc} strokeWidth="5" fill="none" />
        <path d="M140 104 Q150 126 158 112 Q164 132 172 108" fill="#e9765e" />
        <rect x="262" y="168" width="76" height="86" rx="10" fill="#e9765e" />
        <ellipse cx="300" cy="168" rx="38" ry="9" fill="#f29a86" />
        <rect x="262" y="196" width="76" height="26" fill={C.branco} opacity="0.85" />
      </>
    ),
  },
  massas: {
    fundo: "#f0ede6",
    arte: (
      <>
        {sombra(210, 140)}
        <path d="M110 122 L250 122 L240 252 L120 252 Z" fill={C.branco} />
        <rect x="104" y="112" width="152" height="16" rx="7" fill={C.brancoSom} />
        <rect x="114" y="170" width="132" height="34" fill={C.amarelo} />
        <text x="180" y="193" textAnchor="middle" fontSize="16" fill={C.carvao} style={fonte}>
          MASSA
        </text>
        <path d="M262 160 L326 146 L332 186 L268 198 Z" fill={C.cromo} />
        <line x1="330" y1="166" x2="372" y2="158" stroke={C.madeira} strokeWidth="14" strokeLinecap="round" />
        <path d="M118 112 Q150 92 182 108 Q214 92 244 112 Z" fill="#f4f1ea" />
      </>
    ),
  },
  rolos: {
    fundo: "#fdf3c4",
    arte: (
      <>
        {sombra(200, 140)}
        <rect x="100" y="78" width="160" height="50" rx="25" fill="#6f94b5" />
        <rect x="112" y="84" width="136" height="10" rx="5" fill="#8fb0cc" />
        <path
          d="M260 103 L292 103 L292 146 L234 172"
          stroke={C.cinzaEsc}
          strokeWidth="7"
          fill="none"
          strokeLinejoin="round"
        />
        <line x1="234" y1="172" x2="198" y2="238" stroke={C.carvao} strokeWidth="20" strokeLinecap="round" />
        <rect x="68" y="196" width="66" height="34" rx="4" fill={C.amarelo} />
        <rect x="68" y="186" width="66" height="14" rx="3" fill={C.cromo} />
        <rect x="86" y="140" width="30" height="50" rx="12" fill={C.madeira} />
        <path d="M68 226 L134 226 L130 240 L72 240 Z" fill="#6f94b5" />
      </>
    ),
  },

  // ---------- porcelanatos e revestimentos ----------
  porcelanato: {
    fundo: "#dcd7cd",
    arte: (
      <>
        <polygon points="0,300 400,300 320,160 80,160" fill="#f3f1ec" />
        {[
          [-90, 128],
          [70, 164],
          [200, 200],
          [330, 236],
          [490, 272],
        ].map(([xb, xt]) => (
          <line key={xb} x1={xb} y1="300" x2={xt} y2="160" stroke="#d9d4ca" strokeWidth="3" />
        ))}
        {[184, 220, 268].map((y) => (
          <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="#d9d4ca" strokeWidth="3" />
        ))}
        <path d="M60 280 Q120 240 170 262 T260 236" stroke="#c9c2b6" strokeWidth="2" fill="none" />
        <path d="M220 200 Q260 186 300 204" stroke="#c9c2b6" strokeWidth="2" fill="none" />
        <rect y="150" width="400" height="10" fill="#f8f6f1" />
      </>
    ),
  },
  pisos: {
    fundo: "#efe7da",
    arte: (
      <>
        <polygon points="0,300 400,300 340,160 60,160" fill="#b88a5c" />
        {[-120, -40, 40, 120, 200, 280, 360, 440, 520].map((xb, i) => (
          <line key={xb} x1={xb} y1="300" x2={60 + i * 35} y2="160" stroke="#8a5f39" strokeWidth="2.5" />
        ))}
        {[
          [70, 200],
          [190, 230],
          [300, 190],
          [120, 262],
          [250, 280],
        ].map(([x, y]) => (
          <line key={`${x}-${y}`} x1={x} y1={y} x2={x + 32} y2={y} stroke="#8a5f39" strokeWidth="2.5" />
        ))}
        <rect y="152" width="400" height="10" fill={C.branco} />
      </>
    ),
  },
  revestimentos: {
    fundo: "#f6f5f1",
    arte: (
      <>
        {[40, 68, 96, 124, 152, 180, 208].map((y, r) =>
          [-30, 34, 98, 162, 226, 290, 354].map((x) => (
            <rect
              key={`${x}-${y}`}
              x={x + (r % 2) * 32}
              y={y}
              width="60"
              height="25"
              rx="3"
              fill="#fdfdfb"
              stroke="#dcd8d0"
              strokeWidth="2"
            />
          )),
        )}
        <rect y="236" width="400" height="22" fill={C.carvao} />
        <rect y="258" width="400" height="42" fill="#3a3d42" />
        <path d="M300 236 L316 196 L332 236 Z" fill={C.verde} />
        <rect x="304" y="222" width="24" height="14" fill={C.madeira} />
      </>
    ),
  },
  rejunte: {
    fundo: "#ece6df",
    arte: (
      <>
        {sombra(220, 160)}
        {[
          [44, 134],
          [118, 134],
          [44, 196],
          [118, 196],
        ].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="70" height="58" rx="3" fill="#f3f1ec" />
        ))}
        <rect x="40" y="130" width="152" height="128" fill="none" stroke={C.cinza} strokeWidth="5" />
        <path
          d="M212 176 L292 176 L292 214 L284 222 L276 214 L268 222 L260 214 L252 222 L244 214 L236 222 L228 214 L220 222 L212 214 Z"
          fill={C.cromo}
        />
        <line x1="252" y1="176" x2="252" y2="146" stroke={C.cromoEsc} strokeWidth="6" />
        <rect x="232" y="128" width="40" height="22" rx="10" fill={C.madeira} />
        <rect x="306" y="150" width="74" height="104" rx="14" fill="#cfc8bb" />
        <rect x="306" y="184" width="74" height="26" fill={C.amarelo} />
      </>
    ),
  },

  // ---------- ferramentas ----------
  eletricas: {
    fundo: "#fdf3c4",
    arte: (
      <>
        {sombra(205, 120)}
        <rect x="120" y="98" width="164" height="60" rx="22" fill={C.amarelo} />
        <rect x="108" y="100" width="36" height="56" rx="14" fill={C.carvao} />
        <rect x="282" y="112" width="36" height="32" rx="6" fill={C.carvao} />
        <rect x="318" y="123" width="56" height="10" rx="3" fill={C.cromoEsc} />
        <polygon points="164,154 226,154 214,230 178,230" fill={C.carvao} />
        <rect x="202" y="160" width="12" height="22" rx="4" fill={C.amareloEsc} />
        <rect x="150" y="226" width="94" height="36" rx="9" fill={C.amarelo} />
        <rect x="150" y="226" width="94" height="10" rx="5" fill={C.carvao} />
        {[176, 192, 208].map((x) => (
          <rect key={x} x={x} y="114" width="5" height="26" rx="2" fill={C.amareloEsc} />
        ))}
      </>
    ),
  },
  manuais: {
    fundo: "#eef0f5",
    arte: (
      <>
        {sombra(200, 140)}
        <line x1="110" y1="246" x2="206" y2="112" stroke={C.madeira} strokeWidth="18" strokeLinecap="round" />
        <polygon points="172,74 262,118 250,140 160,96" fill="#4a4d52" />
        <path
          d="M160 96 Q140 92 136 70"
          stroke="#4a4d52"
          strokeWidth="12"
          fill="none"
          strokeLinecap="round"
        />
        <line x1="236" y1="250" x2="270" y2="200" stroke={C.amarelo} strokeWidth="26" strokeLinecap="round" />
        <line x1="270" y1="200" x2="330" y2="110" stroke={C.cromo} strokeWidth="7" strokeLinecap="round" />
        <line
          x1="236"
          y1="250"
          x2="270"
          y2="200"
          stroke={C.carvao}
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.25"
        />
      </>
    ),
  },
  jardinagem: {
    fundo: "#e8f0e2",
    arte: (
      <>
        {sombra(200, 150)}
        <rect x="88" y="150" width="122" height="96" rx="16" fill={C.verde} />
        <path d="M100 152 Q149 96 198 152" stroke={C.verdeEsc} strokeWidth="11" fill="none" />
        <polygon points="208,184 290,128 298,138 214,204" fill={C.verdeEsc} />
        <rect
          x="286"
          y="118"
          width="22"
          height="30"
          rx="4"
          fill={C.verdeEsc}
          transform="rotate(-34 297 133)"
        />
        <rect x="96" y="176" width="106" height="12" fill={C.amarelo} opacity="0.9" />
        <line x1="330" y1="252" x2="350" y2="150" stroke={C.madeira} strokeWidth="10" strokeLinecap="round" />
        <path d="M352 140 Q372 112 352 86 Q332 112 352 140 Z" fill={C.cromoEsc} />
      </>
    ),
  },
  medicao: {
    fundo: "#fdf3c4",
    arte: (
      <>
        {sombra(220, 150)}
        <rect x="200" y="214" width="170" height="20" fill="#fff2a8" />
        {Array.from({ length: 17 }, (_, i) => 206 + i * 10).map((x, i) => (
          <line
            key={x}
            x1={x}
            y1="214"
            x2={x}
            y2={i % 5 === 0 ? 228 : 221}
            stroke={C.carvao}
            strokeWidth="1.5"
          />
        ))}
        <rect x="366" y="208" width="8" height="32" fill={C.carvao} />
        <rect x="96" y="112" width="124" height="124" rx="26" fill={C.amarelo} />
        <rect
          x="96"
          y="112"
          width="124"
          height="124"
          rx="26"
          fill="none"
          stroke={C.amareloEsc}
          strokeWidth="6"
        />
        <circle cx="158" cy="174" r="34" fill={C.carvao} />
        <circle cx="158" cy="174" r="14" fill={C.amarelo} />
        <rect x="196" y="122" width="16" height="30" rx="5" fill={C.carvao} />
      </>
    ),
  },

  // ---------- material elétrico ----------
  fios: {
    fundo: "#e8edf3",
    arte: (
      <>
        {sombra(200, 150)}
        {[
          [128, 160, C.vermelho],
          [272, 156, "#2c55a0"],
        ].map(([cx, cy, cor]) => (
          <g key={String(cor)}>
            {[56, 44, 32].map((r) => (
              <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke={String(cor)} strokeWidth="11" />
            ))}
          </g>
        ))}
        {[54, 42, 30].map((r) => (
          <circle key={r} cx="200" cy="210" r={r} fill="none" stroke={C.verde} strokeWidth="11" />
        ))}
        {[54, 42, 30].map((r) => (
          <circle
            key={`a${r}`}
            cx="200"
            cy="210"
            r={r}
            fill="none"
            stroke={C.amarelo}
            strokeWidth="11"
            strokeDasharray="14 14"
          />
        ))}
        <path
          d="M254 214 Q300 250 352 222"
          stroke={C.verde}
          strokeWidth="11"
          fill="none"
          strokeLinecap="round"
        />
      </>
    ),
  },
  disjuntores: {
    fundo: "#e8edf3",
    arte: (
      <>
        {sombra(200, 160)}
        <rect x="40" y="146" width="320" height="16" rx="3" fill={C.cromo} />
        {[0, 1, 2, 3].map((i) => {
          const x = 62 + i * 72;
          const ligado = i !== 2;
          return (
            <g key={i}>
              <rect
                x={x}
                y="78"
                width="60"
                height="172"
                rx="7"
                fill={C.branco}
                stroke={C.areia}
                strokeWidth="2"
              />
              <rect x={x + 12} y="94" width="36" height="10" rx="2" fill={C.areia} />
              <text x={x + 30} y="124" textAnchor="middle" fontSize="13" fill={C.carvao} style={fonte}>
                C{[32, 20, 16, 40][i]}
              </text>
              <rect x={x + 19} y="138" width="22" height="44" rx="4" fill={C.carvao} />
              <rect x={x + 22} y={ligado ? 142 : 160} width="16" height="18" rx="3" fill={C.amarelo} />
              <rect x={x + 12} y="222" width="36" height="8" rx="2" fill={C.areia} />
            </g>
          );
        })}
      </>
    ),
  },
  tomadas: {
    fundo: "#efe7da",
    arte: (
      <>
        <rect
          x="84"
          y="96"
          width="110"
          height="140"
          rx="14"
          fill="#000"
          opacity="0.08"
          transform="translate(4 6)"
        />
        <rect x="84" y="96" width="110" height="140" rx="14" fill={C.branco} />
        <circle cx="139" cy="166" r="36" fill={C.brancoSom} />
        <ellipse cx="125" cy="158" rx="4.5" ry="7" fill={C.carvao} />
        <ellipse cx="153" cy="158" rx="4.5" ry="7" fill={C.carvao} />
        <ellipse cx="139" cy="182" rx="4.5" ry="7" fill={C.carvao} />
        <rect
          x="216"
          y="96"
          width="110"
          height="140"
          rx="14"
          fill="#000"
          opacity="0.08"
          transform="translate(4 6)"
        />
        <rect x="216" y="96" width="110" height="140" rx="14" fill={C.branco} />
        <rect x="246" y="128" width="50" height="76" rx="8" fill="#f3f1ec" stroke={C.areia} strokeWidth="2" />
        <line x1="246" y1="166" x2="296" y2="166" stroke={C.areia} strokeWidth="2" />
        <rect x="262" y="134" width="18" height="6" rx="3" fill={C.amarelo} />
      </>
    ),
  },
  quadros: {
    fundo: "#e8edf3",
    arte: (
      <>
        {sombra(220, 140)}
        <rect x="100" y="54" width="190" height="200" rx="10" fill={C.areia} />
        <rect x="116" y="72" width="158" height="164" rx="4" fill="#f3f1ec" />
        {[96, 166].map((y) =>
          [0, 1, 2, 3, 4].map((i) => (
            <g key={`${y}-${i}`}>
              <rect
                x={126 + i * 28}
                y={y}
                width="24"
                height="52"
                rx="3"
                fill={C.branco}
                stroke={C.cinza}
                strokeWidth="1.5"
              />
              <rect x={133 + i * 28} y={y + 14} width="10" height="14" rx="2" fill={C.amarelo} />
            </g>
          )),
        )}
        <polygon points="290,54 352,74 352,234 290,254" fill="#c9c4bb" />
        <rect x="334" y="140" width="8" height="34" rx="3" fill={C.cinzaEsc} />
      </>
    ),
  },

  // ---------- material hidráulico ----------
  tubos: {
    fundo: "#f0ebe4",
    arte: (
      <>
        {sombra(190, 150)}
        {[
          [44, 222],
          [44, 194],
          [74, 166],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <rect x={x} y={y} width="250" height="28" rx="14" fill={C.pvc} />
            <rect x={x + 10} y={y + 4} width="230" height="6" rx="3" fill={C.pvcClaro} />
            <ellipse cx={x + 248} cy={y + 14} rx="7" ry="14" fill="#6e3f1f" />
          </g>
        ))}
        <path d="M318 150 L318 96 Q318 70 344 70 L384 70" stroke={C.pvc} strokeWidth="28" fill="none" />
        <rect x="302" y="140" width="32" height="18" rx="4" fill={C.pvcClaro} />
        <rect x="370" y="54" width="18" height="32" rx="4" fill={C.pvcClaro} />
      </>
    ),
  },
  registros: {
    fundo: "#eef0f5",
    arte: (
      <>
        {sombra(200, 150)}
        <rect x="30" y="170" width="340" height="28" rx="6" fill={C.cromo} />
        <rect x="30" y="174" width="340" height="6" fill="#e3e6ea" />
        <rect x="160" y="152" width="80" height="64" rx="12" fill="#b0b6bd" />
        <rect x="192" y="110" width="16" height="44" fill={C.cromoEsc} />
        <ellipse cx="200" cy="106" rx="54" ry="13" fill="none" stroke={C.vermelho} strokeWidth="10" />
        <line x1="146" y1="106" x2="254" y2="106" stroke={C.vermelho} strokeWidth="6" />
        <rect x="190" y="98" width="20" height="14" rx="4" fill="#8e1f1b" />
      </>
    ),
  },
  caixas: {
    fundo: "#e6f0f2",
    arte: (
      <>
        {sombra(200, 120)}
        <path d="M104 124 L296 124 L280 250 L120 250 Z" fill={C.azul} />
        {[156, 188, 220].map((y) => (
          <line
            key={y}
            x1={104 + (y - 124) * 0.13}
            y1={y}
            x2={296 - (y - 124) * 0.13}
            y2={y}
            stroke={C.azulEsc}
            strokeWidth="5"
          />
        ))}
        <ellipse cx="200" cy="122" rx="100" ry="18" fill="#3b7cc6" />
        <ellipse cx="200" cy="116" rx="40" ry="8" fill="#5592d6" />
        <rect x="112" y="124" width="14" height="120" fill="#4a86cc" opacity="0.6" />
      </>
    ),
  },
  mangueiras: {
    fundo: "#e8f0e2",
    arte: (
      <>
        {sombra(200, 140)}
        <rect x="150" y="82" width="60" height="22" rx="6" fill={C.cinzaEsc} />
        {[
          [90, 72],
          [74, 58],
          [58, 44],
        ].map(([rx, ry]) => (
          <ellipse key={rx} cx="180" cy="170" rx={rx} ry={ry} fill="none" stroke={C.verde} strokeWidth="12" />
        ))}
        <path
          d="M262 196 Q300 244 340 214"
          stroke={C.verde}
          strokeWidth="12"
          fill="none"
          strokeLinecap="round"
        />
        <rect
          x="334"
          y="196"
          width="36"
          height="20"
          rx="6"
          fill={C.amarelo}
          transform="rotate(-30 352 206)"
        />
        <rect x="362" y="180" width="14" height="14" rx="3" fill={C.carvao} transform="rotate(-30 369 187)" />
      </>
    ),
  },

  // ---------- iluminação (fundo escuro para a luz aparecer) ----------
  pendentes: {
    fundo: C.carvao,
    arte: (
      <>
        <defs>
          <radialGradient id="d-pend" cx="0.5" cy="0" r="1">
            <stop offset="0" stopColor="#fff3c4" stopOpacity="0.55" />
            <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
          </radialGradient>
        </defs>
        {[
          [110, 120, C.amarelo],
          [200, 160, C.branco],
          [290, 110, "#4a4d52"],
        ].map(([x, y, cor]) => (
          <g key={String(x)}>
            <ellipse cx={Number(x)} cy={Number(y) + 60} rx="70" ry="80" fill="url(#d-pend)" />
            <line x1={Number(x)} y1="0" x2={Number(x)} y2={Number(y) - 30} stroke="#5c5f66" strokeWidth="2" />
            <path
              d={`M${Number(x) - 36} ${y} Q${Number(x) - 36} ${Number(y) - 34} ${x} ${Number(y) - 34} Q${Number(x) + 36} ${Number(y) - 34} ${Number(x) + 36} ${y} Z`}
              fill={String(cor)}
            />
            <ellipse cx={Number(x)} cy={Number(y) + 1} rx="34" ry="5" fill="#fff3c4" />
          </g>
        ))}
      </>
    ),
  },
  plafons: {
    fundo: C.carvao,
    arte: (
      <>
        <defs>
          <linearGradient id="d-plaf" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff6dc" stopOpacity="0.45" />
            <stop offset="1" stopColor="#fff6dc" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="400" height="58" fill="#3a3d42" />
        <polygon points="118,82 282,82 380,300 20,300" fill="url(#d-plaf)" />
        <rect x="104" y="58" width="192" height="16" rx="4" fill={C.brancoSom} />
        <ellipse cx="200" cy="76" rx="96" ry="12" fill={C.branco} />
      </>
    ),
  },
  lampadas: {
    fundo: C.carvao,
    arte: (
      <>
        <defs>
          <radialGradient id="d-lamp" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fff3c4" stopOpacity="0.6" />
            <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="120" r="130" fill="url(#d-lamp)" />
        <path
          d="M200 52 A64 64 0 0 1 242 164 L236 182 L164 182 L158 164 A64 64 0 0 1 200 52 Z"
          fill="#fff8e1"
        />
        <rect x="170" y="182" width="60" height="14" rx="4" fill={C.cromo} />
        {[198, 212, 226].map((y) => (
          <rect key={y} x="174" y={y} width="52" height="10" rx="4" fill={C.cromoEsc} />
        ))}
        <path d="M186 238 L214 238 L200 252 Z" fill="#5c5f66" />
      </>
    ),
  },
  trilhos: {
    fundo: C.carvao,
    arte: (
      <>
        <defs>
          <linearGradient id="d-tril" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff6dc" stopOpacity="0.4" />
            <stop offset="1" stopColor="#fff6dc" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect x="30" y="40" width="340" height="14" rx="7" fill={C.preto} stroke="#4a4d52" strokeWidth="2" />
        {[
          [100, -18],
          [200, 0],
          [300, 18],
        ].map(([x, a]) => (
          <g key={x}>
            <polygon
              points={`${x - 14},104 ${x + 14},104 ${x + 60 + a * 2},300 ${x - 60 + a * 2},300`}
              fill="url(#d-tril)"
            />
            <line x1={x} y1="54" x2={x} y2="70" stroke="#4a4d52" strokeWidth="5" />
            <rect
              x={x - 16}
              y="66"
              width="32"
              height="44"
              rx="7"
              fill={C.preto}
              transform={`rotate(${a} ${x} 70)`}
            />
            <ellipse cx={x + a * 0.7} cy="108" rx="13" ry="4" fill="#fff3c4" />
          </g>
        ))}
      </>
    ),
  },

  // ---------- louças e metais ----------
  vasos: {
    fundo: "#e9eef0",
    arte: (
      <>
        {sombra(205, 100)}
        <rect x="146" y="58" width="118" height="92" rx="14" fill={C.branco} />
        <rect x="140" y="50" width="130" height="16" rx="7" fill={C.brancoSom} />
        <rect x="192" y="40" width="26" height="12" rx="4" fill={C.cromo} />
        <path
          d="M134 150 L276 150 Q276 212 228 222 L224 254 L186 254 L182 222 Q134 212 134 150 Z"
          fill={C.branco}
        />
        <ellipse cx="205" cy="152" rx="74" ry="13" fill={C.brancoSom} />
        <path d="M182 222 Q205 232 228 222" stroke={C.brancoSom} strokeWidth="4" fill="none" />
      </>
    ),
  },
  torneiras: {
    fundo: "#e9eef0",
    arte: (
      <>
        <rect y="222" width="400" height="78" fill={C.carvao} />
        <rect x="236" y="226" width="130" height="12" rx="6" fill="#1b1b1d" />
        <rect x="160" y="182" width="28" height="42" rx="6" fill={C.cromo} />
        <path
          d="M174 184 L174 92 Q174 60 214 60 Q262 60 262 102 L262 140"
          stroke={C.cromo}
          strokeWidth="13"
          fill="none"
          strokeLinecap="round"
        />
        {[110, 124, 138, 152, 166].map((y) => (
          <ellipse key={y} cx="174" cy={y} rx="12" ry="4" fill="none" stroke={C.cromoEsc} strokeWidth="3" />
        ))}
        <rect x="252" y="138" width="20" height="32" rx="6" fill={C.cromoEsc} />
        <rect x="186" y="190" width="40" height="10" rx="5" fill={C.cromo} />
      </>
    ),
  },
  cubas: {
    fundo: "#efe7da",
    arte: (
      <>
        <rect x="40" y="200" width="320" height="22" rx="3" fill={C.madeira} />
        <rect x="60" y="222" width="280" height="60" fill={C.madeiraEsc} />
        <line x1="200" y1="226" x2="200" y2="278" stroke="#5e3f24" strokeWidth="3" />
        <rect x="118" y="146" width="164" height="56" rx="18" fill={C.branco} />
        <ellipse cx="200" cy="148" rx="82" ry="10" fill={C.brancoSom} />
        <path
          d="M306 200 L306 104 L256 104 L256 120"
          stroke={C.carvao}
          strokeWidth="9"
          fill="none"
          strokeLinejoin="round"
        />
        <rect x="296" y="180" width="20" height="22" rx="4" fill={C.carvao} />
      </>
    ),
  },
  chuveiros: {
    fundo: "#eef0f5",
    arte: (
      <>
        {[60, 120, 180, 240].map((y) => (
          <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="#dde1e8" strokeWidth="2" />
        ))}
        {[100, 200, 300].map((x) => (
          <line key={x} x1={x} y1="0" x2={x} y2="300" stroke="#dde1e8" strokeWidth="2" />
        ))}
        <path
          d="M340 30 L340 64 L250 64"
          stroke={C.carvao}
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
        />
        <rect x="236" y="62" width="10" height="16" fill={C.carvao} />
        <ellipse cx="240" cy="86" rx="56" ry="14" fill={C.preto} />
        {[-40, -24, -8, 8, 24, 40].map((d) => (
          <line
            key={d}
            x1={240 + d}
            y1="104"
            x2={240 + d * 1.8}
            y2="290"
            stroke={C.azulClaro}
            strokeWidth="3"
            strokeDasharray="22 12"
            opacity="0.85"
          />
        ))}
      </>
    ),
  },

  // ---------- acabamentos e decoração ----------
  gabinetes: {
    fundo: "#efe7da",
    arte: (
      <>
        {sombra(200, 110)}
        <rect
          x="150"
          y="34"
          width="100"
          height="74"
          rx="8"
          fill="#cfe0ee"
          stroke={C.madeira}
          strokeWidth="6"
        />
        <line x1="168" y1="96" x2="204" y2="46" stroke="#fff" strokeWidth="6" opacity="0.6" />
        <rect x="110" y="146" width="180" height="96" rx="6" fill={C.madeira} />
        <line x1="110" y1="194" x2="290" y2="194" stroke={C.madeiraEsc} strokeWidth="3" />
        <rect x="180" y="166" width="40" height="7" rx="3" fill={C.carvao} />
        <rect x="180" y="214" width="40" height="7" rx="3" fill={C.carvao} />
        <rect x="140" y="124" width="120" height="24" rx="10" fill={C.branco} />
        <path d="M244 124 L244 108 L228 108" stroke={C.cromoEsc} strokeWidth="5" fill="none" />
        <rect x="122" y="242" width="8" height="16" fill={C.carvao} />
        <rect x="270" y="242" width="8" height="16" fill={C.carvao} />
      </>
    ),
  },
  espelhos: {
    fundo: "#e2d2b6",
    arte: (
      <>
        <defs>
          <linearGradient id="d-esp" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e8f1f8" />
            <stop offset="1" stopColor="#a9c3d6" />
          </linearGradient>
        </defs>
        <path
          d="M160 82 L200 22 L240 82"
          stroke={C.madeiraEsc}
          strokeWidth="9"
          fill="none"
          strokeLinejoin="round"
        />
        <rect x="192" y="14" width="16" height="12" rx="3" fill={C.carvao} />
        <circle cx="200" cy="160" r="88" fill="#000" opacity="0.1" transform="translate(6 8)" />
        <circle cx="200" cy="160" r="88" fill={C.madeiraEsc} />
        <circle cx="200" cy="160" r="78" fill="url(#d-esp)" />
        <path d="M150 196 L226 104" stroke="#fff" strokeWidth="14" opacity="0.45" strokeLinecap="round" />
        <path d="M176 216 L240 140" stroke="#fff" strokeWidth="6" opacity="0.35" strokeLinecap="round" />
      </>
    ),
  },
  // ---------- telhas e impermeabilizantes (o desenho das caixas d'água fica lá na hidráulica) ----------
  telhas: {
    fundo: "#f3e9df",
    arte: (
      <>
        {sombra(200, 150)}
        {/* um telhado de telhas coloniais: fileiras de canais, a de baixo por cima da de cima */}
        <polygon points="40,250 360,250 330,96 70,96" fill={C.tijoloEsc} />
        {[96, 134, 172, 210].map((y, fila) => (
          <g key={y}>
            {Array.from({ length: 9 }, (_, i) => {
              const recuo = (250 - y) * 0.19;
              const x0 = 40 + recuo * 1.0 + (fila % 2 ? 14 : 0);
              const larg = (320 - recuo * 2) / 9;
              const x = x0 + i * larg;
              return (
                <g key={x}>
                  <path
                    d={`M${x} ${y + 40} L${x} ${y + 8} Q${x + larg / 2} ${y - 6} ${x + larg} ${y + 8} L${x + larg} ${y + 40} Z`}
                    fill={C.tijolo}
                  />
                  <path
                    d={`M${x + 5} ${y + 12} Q${x + larg / 2} ${y + 1} ${x + larg - 5} ${y + 12}`}
                    stroke="#d98a63"
                    strokeWidth="4"
                    fill="none"
                  />
                </g>
              );
            })}
          </g>
        ))}
        {/* a cumeeira no alto */}
        <rect x="66" y="84" width="268" height="18" rx="9" fill={C.tijoloEsc} />
        <rect x="74" y="86" width="252" height="5" rx="2.5" fill="#d98a63" />
      </>
    ),
  },
  impermeabilizantes: {
    fundo: "#e8eef2",
    arte: (
      <>
        {sombra(200, 160)}
        {/* o balde do impermeabilizante (manta líquida) */}
        <path d="M70 120 L190 120 L180 252 L80 252 Z" fill={C.cinza} />
        <ellipse cx="130" cy="120" rx="60" ry="12" fill={C.brancoSom} />
        <rect x="76" y="150" width="108" height="64" fill={C.azul} />
        <rect x="76" y="150" width="108" height="10" fill={C.amarelo} />
        <path d="M112 176 Q130 150 148 176 Q148 196 130 198 Q112 196 112 176 Z" fill={C.azulClaro} />
        <path d="M82 116 Q130 70 178 116" stroke={C.cinzaEsc} strokeWidth="5" fill="none" />
        {/* o rolo de manta asfáltica */}
        <rect x="214" y="196" width="150" height="56" rx="6" fill={C.preto} />
        <ellipse cx="364" cy="224" rx="14" ry="28" fill="#3a3a3e" />
        <ellipse cx="364" cy="224" rx="6" ry="12" fill={C.cinzaEsc} />
        <rect x="222" y="204" width="134" height="6" rx="3" fill="#3a3a3e" />
        {/* a gota que não passa */}
        <path d="M282 92 Q300 120 300 136 A18 18 0 0 1 264 136 Q264 120 282 92 Z" fill={C.azulClaro} />
        <rect x="246" y="160" width="74" height="10" rx="5" fill={C.amarelo} />
      </>
    ),
  },

  // ---------- produtos para piscina ----------
  cloro: {
    fundo: "#e3f0f4",
    arte: (
      <>
        {sombra(200, 160)}
        {/* a água da piscina atrás */}
        <rect x="0" y="198" width="400" height="56" fill={C.azulClaro} opacity="0.55" />
        <path
          d="M20 214 Q40 206 60 214 T100 214 M300 222 Q320 214 340 222 T380 222"
          stroke="#fff"
          strokeWidth="3"
          fill="none"
          opacity="0.8"
        />
        {/* o balde de cloro */}
        <path d="M96 106 L226 106 L214 250 L108 250 Z" fill={C.branco} />
        <rect x="90" y="92" width="142" height="22" rx="6" fill={C.azul} />
        <rect x="102" y="140" width="118" height="70" fill="#2a9db8" />
        <rect x="102" y="140" width="118" height="10" fill={C.amarelo} />
        <text x="161" y="190" textAnchor="middle" fontSize="26" fill="#fff" style={fonte}>
          CLORO
        </text>
        {/* o frasco do tratamento (algicida) e o medidor de pH */}
        <rect x="250" y="150" width="56" height="100" rx="10" fill={C.verde} />
        <rect x="264" y="130" width="28" height="22" rx="4" fill={C.verdeEsc} />
        <rect x="256" y="182" width="44" height="30" fill={C.branco} opacity="0.85" />
        <rect x="322" y="192" width="34" height="58" rx="6" fill={C.branco} />
        <rect x="328" y="200" width="22" height="8" rx="2" fill="#f2c94c" />
        <rect x="328" y="212" width="22" height="8" rx="2" fill="#e9765e" />
        <rect x="328" y="224" width="22" height="8" rx="2" fill="#b05bd6" />
      </>
    ),
  },
  piscina: {
    fundo: "#e8f0e2",
    arte: (
      <>
        {sombra(200, 160)}
        <rect x="56" y="148" width="288" height="98" rx="12" fill={C.azul} />
        {[80, 120, 160, 200, 240, 280, 320].map((x) => (
          <line key={x} x1={x} y1="152" x2={x} y2="242" stroke={C.azulEsc} strokeWidth="3" />
        ))}
        <polygon points="62,150 338,150 318,116 82,116" fill={C.azulClaro} />
        <rect x="56" y="140" width="288" height="14" rx="7" fill="#cfe0ee" />
        <path
          d="M110 132 Q130 124 150 132 T190 132"
          stroke="#fff"
          strokeWidth="3"
          fill="none"
          opacity="0.8"
        />
        <ellipse cx="250" cy="130" rx="26" ry="9" fill="none" stroke={C.amarelo} strokeWidth="9" />
        <line x1="346" y1="124" x2="372" y2="250" stroke={C.cromoEsc} strokeWidth="5" />
        <line x1="330" y1="124" x2="356" y2="250" stroke={C.cromoEsc} strokeWidth="5" />
      </>
    ),
  },
  decoracao: {
    fundo: "#efe7da",
    arte: (
      <>
        <rect x="236" y="54" width="96" height="116" rx="3" fill={C.carvao} />
        <rect x="246" y="64" width="76" height="96" fill="#f3eee5" />
        <path d="M246 160 L246 124 Q284 100 322 132 L322 160 Z" fill="#c9b79c" />
        <rect x="272" y="80" width="26" height="26" rx="13" fill="#d9772b" />
        <rect x="50" y="212" width="300" height="12" rx="3" fill={C.madeira} />
        <rect x="50" y="224" width="300" height="5" fill={C.madeiraEsc} />
        <path d="M86 212 Q74 168 96 150 L108 150 Q130 168 118 212 Z" fill="#c46a45" />
        <rect x="134" y="182" width="40" height="30" rx="14" fill={C.carvao} />
        <rect x="186" y="176" width="16" height="36" fill="#2c55a0" />
        <rect x="204" y="184" width="14" height="28" fill={C.amarelo} />
        <rect x="220" y="170" width="14" height="42" fill="#a3b59a" />
        <g fill={C.verde}>
          <ellipse cx="300" cy="180" rx="9" ry="26" transform="rotate(-20 300 180)" />
          <ellipse cx="318" cy="178" rx="9" ry="28" transform="rotate(18 318 178)" />
        </g>
        <path d="M294 212 L326 212 L322 196 L298 196 Z" fill="#c8b497" />
      </>
    ),
  },
};

export function Desenho({ id, nome }: { id: string; nome: string }) {
  const d = DESENHOS[id];
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label={nome} className="block size-full">
      <rect width="400" height="300" fill={d?.fundo ?? "#efe7da"} />
      {d?.arte}
    </svg>
  );
}
