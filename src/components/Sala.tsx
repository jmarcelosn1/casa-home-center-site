/*
  Sala de exemplo desenhada em SVG: só a parede muda de cor. Sombra no alto da parede, a luz do
  pendente e o rodapé dão profundidade para a cor parecer tinta de verdade, não um retângulo chapado.
*/
export function Sala({ cor, nome }: { cor: string; nome: string }) {
  return (
    <svg
      viewBox="0 0 800 520"
      role="img"
      aria-label={`Sala de exemplo com a parede pintada de ${nome}`}
      className="block h-auto w-full"
    >
      <defs>
        <linearGradient id="sala-sombra" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.22" />
          <stop offset="0.45" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="sala-canto" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.16" />
          <stop offset="0.18" stopColor="#000" stopOpacity="0" />
          <stop offset="0.82" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.14" />
        </linearGradient>
        <radialGradient id="sala-luz" cx="300" cy="190" r="260" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff6dc" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff6dc" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sala-piso" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a8784b" />
          <stop offset="1" stopColor="#8a5f39" />
        </linearGradient>
      </defs>

      {/* parede */}
      <rect width="800" height="400" fill={cor} style={{ transition: "fill .45s ease" }} />
      <rect width="800" height="400" fill="url(#sala-sombra)" />
      <rect width="800" height="400" fill="url(#sala-canto)" />
      <rect width="800" height="400" fill="url(#sala-luz)" style={{ mixBlendMode: "soft-light" }} />

      {/* quadro */}
      <rect x="560" y="112" width="150" height="190" rx="3" fill="#262628" />
      <rect x="571" y="123" width="128" height="168" fill="#f3eee5" />
      <path d="M571 291 L571 222 Q620 190 660 230 T699 214 L699 291 Z" fill="#c9b79c" />
      <rect x="600" y="150" width="46" height="46" rx="23" fill="#d9772b" opacity="0.9" />

      {/* pendente */}
      <line x1="300" y1="0" x2="300" y2="146" stroke="#1b1b1d" strokeWidth="2" />
      <path d="M262 182 Q262 146 300 146 Q338 146 338 182 Z" fill="#1b1b1d" />
      <ellipse cx="300" cy="183" rx="38" ry="5" fill="#fff3c4" />

      {/* rodapé e piso */}
      <rect y="386" width="800" height="14" fill="#efe9de" />
      <rect y="400" width="800" height="120" fill="url(#sala-piso)" />
      {[430, 462, 496].map((y) => (
        <line key={y} x1="0" y1={y} x2="800" y2={y} stroke="#6f4a2b" strokeOpacity="0.35" strokeWidth="1.5" />
      ))}
      {[
        [140, 400, 430],
        [470, 400, 430],
        [300, 430, 462],
        [640, 430, 462],
        [90, 462, 496],
        [520, 462, 496],
        [240, 496, 520],
        [700, 496, 520],
      ].map(([x, y1, y2]) => (
        <line
          key={`${x}-${y1}`}
          x1={x}
          y1={y1}
          x2={x}
          y2={y2}
          stroke="#6f4a2b"
          strokeOpacity="0.3"
          strokeWidth="1.5"
        />
      ))}

      {/* tapete e sombra do sofá */}
      <ellipse cx="330" cy="470" rx="250" ry="34" fill="#e9e2d4" />
      <ellipse cx="315" cy="400" rx="225" ry="11" fill="#000" opacity="0.22" />

      {/* sofá */}
      <rect x="128" y="250" width="380" height="100" rx="28" fill="#d6d1c7" />
      <rect x="162" y="268" width="152" height="74" rx="20" fill="#e4dfd6" />
      <rect x="322" y="268" width="152" height="74" rx="20" fill="#e4dfd6" />
      <rect x="182" y="286" width="56" height="44" rx="12" fill="#ffd404" transform="rotate(-8 210 308)" />
      <rect x="402" y="288" width="54" height="42" rx="12" fill="#2a2c30" transform="rotate(7 429 309)" />
      <rect x="116" y="322" width="404" height="60" rx="18" fill="#cbc5ba" />
      <rect x="98" y="288" width="54" height="96" rx="22" fill="#d0cabf" />
      <rect x="484" y="288" width="54" height="96" rx="22" fill="#d0cabf" />
      <rect x="134" y="382" width="10" height="16" rx="2" fill="#3b2f25" />
      <rect x="492" y="382" width="10" height="16" rx="2" fill="#3b2f25" />

      {/* mesinha e planta */}
      <rect x="566" y="328" width="70" height="8" rx="3" fill="#3b2f25" />
      <rect x="597" y="336" width="8" height="60" fill="#3b2f25" />
      <rect x="580" y="394" width="42" height="5" rx="2" fill="#3b2f25" />
      <path d="M660 332 L726 332 L716 398 L670 398 Z" fill="#c8b497" />
      <g fill="#4e8a55">
        <ellipse cx="676" cy="282" rx="14" ry="44" transform="rotate(-24 676 282)" />
        <ellipse cx="708" cy="276" rx="14" ry="48" transform="rotate(20 708 276)" />
        <ellipse cx="692" cy="262" rx="12" ry="52" />
      </g>
      <g fill="#3d6f45">
        <ellipse cx="662" cy="304" rx="11" ry="34" transform="rotate(-48 662 304)" />
        <ellipse cx="724" cy="300" rx="11" ry="34" transform="rotate(46 724 300)" />
      </g>
    </svg>
  );
}
