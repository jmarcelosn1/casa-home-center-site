import { useEffect, useRef, useState } from "react";
import { type Catalogo, type Cor, MARCAS, nomeMarca, paraCor } from "@/lib/catalogo";
import { rastrear } from "@/lib/rastreio";

/*
  Achar a cor pela foto: a pessoa tira ou escolhe uma foto (parede, almofada, print do Pinterest),
  toca no ponto da cor e vê as 5 cores Coral e Iquine mais parecidas. Tudo acontece no próprio
  aparelho (a foto não sai dele e não custa nada): a cor do ponto é a média de um quadradinho em volta
  do toque, e a comparação usa a fórmula CIEDE2000, que mede a diferença do jeito que o olho enxerga.
*/

type Lab = [number, number, number];

function paraLab(hex: string): Lab {
  const n = Number.parseInt(hex.slice(1), 16);
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const r = lin((n >> 16) & 255);
  const g = lin((n >> 8) & 255);
  const b = lin(n & 255);
  const x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
  const y = r * 0.2126 + g * 0.7152 + b * 0.0722;
  const z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}

/** CIEDE2000: a diferença entre duas cores como o olho percebe (abaixo de ~2, quase igual). */
function deltaE([L1, a1, b1]: Lab, [L2, a2, b2]: Lab) {
  const rad = Math.PI / 180;
  const C1 = Math.hypot(a1, b1);
  const C2 = Math.hypot(a2, b2);
  const Cm = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
  const a1p = (1 + G) * a1;
  const a2p = (1 + G) * a2;
  const C1p = Math.hypot(a1p, b1);
  const C2p = Math.hypot(a2p, b2);
  const h = (b: number, a: number) => {
    const v = Math.atan2(b, a) / rad;
    return v < 0 ? v + 360 : v;
  };
  const h1 = h(b1, a1p);
  const h2 = h(b2, a2p);
  const dL = L2 - L1;
  const dC = C2p - C1p;
  let dh = 0;
  if (C1p * C2p) dh = Math.abs(h2 - h1) <= 180 ? h2 - h1 : h2 - h1 > 180 ? h2 - h1 - 360 : h2 - h1 + 360;
  const dH = 2 * Math.sqrt(C1p * C2p) * Math.sin((dh / 2) * rad);
  const Lm = (L1 + L2) / 2;
  const Cmp = (C1p + C2p) / 2;
  let Hm = h1 + h2;
  if (C1p * C2p)
    Hm = Math.abs(h1 - h2) <= 180 ? (h1 + h2) / 2 : h1 + h2 < 360 ? (h1 + h2 + 360) / 2 : (h1 + h2 - 360) / 2;
  const T =
    1 -
    0.17 * Math.cos((Hm - 30) * rad) +
    0.24 * Math.cos(2 * Hm * rad) +
    0.32 * Math.cos((3 * Hm + 6) * rad) -
    0.2 * Math.cos((4 * Hm - 63) * rad);
  const SL = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2);
  const SC = 1 + 0.045 * Cmp;
  const SH = 1 + 0.015 * Cmp * T;
  const RT =
    -2 *
    Math.sqrt(Cmp ** 7 / (Cmp ** 7 + 25 ** 7)) *
    Math.sin(60 * Math.exp(-(((Hm - 275) / 25) ** 2)) * rad);
  return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH));
}

const hexDe = (r: number, g: number, b: number) =>
  `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`.toUpperCase();

/** As cores do catálogo já em Lab (calculadas uma vez só). */
let tabela: { cor: Cor; lab: Lab }[] | null = null;
let deQualCatalogo: Catalogo | null = null;
function cores(catalogo: Catalogo) {
  if (tabela && deQualCatalogo === catalogo) return tabela;
  tabela = MARCAS.flatMap(({ id }) => catalogo[id].map((l) => ({ cor: paraCor(id, l), lab: paraLab(l[2]) })));
  deQualCatalogo = catalogo;
  return tabela;
}

export function CorPelaFoto({
  catalogo,
  onEscolher,
  className = "botao botao-amarelo botao-sm mt-3 w-full",
  emoji = false,
}: {
  catalogo: Catalogo | null;
  onEscolher: (c: Cor) => void;
  /** o visual do botão que abre a foto (no topo da Fábrica de Cores ele é o botão de vidro) */
  className?: string;
  /**
   * Usa o emoji da câmera (📷) no lugar do desenho: cada aparelho mostra o emoji dele (no iPhone, o
   * da Apple), sem precisar copiar imagem de ninguém.
   */
  emoji?: boolean;
}) {
  const arquivoRef = useRef<HTMLInputElement>(null);
  const dialogoRef = useRef<HTMLDialogElement>(null);
  const telaRef = useRef<HTMLCanvasElement>(null);
  const [foto, setFoto] = useState<string | null>(null);
  const [ponto, setPonto] = useState<{ x: number; y: number } | null>(null);
  const [amostra, setAmostra] = useState<string | null>(null);
  const [achadas, setAchadas] = useState<{ cor: Cor; dif: number }[]>([]);
  /** a cor que a pessoa tocou em "Usar": antes de aplicar, aparece o aviso de conferir na loja */
  const [escolhida, setEscolhida] = useState<Cor | null>(null);

  useEffect(() => {
    const d = dialogoRef.current;
    if (!d) return;
    if (foto && !d.open) d.showModal();
    if (!foto && d.open) d.close();
  }, [foto]);

  /** Lê a cor em volta do ponto (média de um quadradinho) e acha as 5 mais parecidas. */
  const medir = (fx: number, fy: number) => {
    const tela = telaRef.current;
    if (!tela || !catalogo) return;
    const ctx = tela.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const raio = Math.max(3, Math.round(Math.min(tela.width, tela.height) * 0.012));
    const x0 = Math.max(0, Math.round(fx * tela.width) - raio);
    const y0 = Math.max(0, Math.round(fy * tela.height) - raio);
    const lado = raio * 2 + 1;
    const { data } = ctx.getImageData(
      x0,
      y0,
      Math.min(lado, tela.width - x0),
      Math.min(lado, tela.height - y0),
    );
    let r = 0;
    let g = 0;
    let b = 0;
    const n = data.length / 4;
    for (let i = 0; i < data.length; i += 4) {
      r += data[i];
      g += data[i + 1];
      b += data[i + 2];
    }
    const hex = hexDe(r / n, g / n, b / n);
    const lab = paraLab(hex);
    setPonto({ x: fx, y: fy });
    setAmostra(hex);
    setAchadas(
      cores(catalogo)
        .map(({ cor, lab: l }) => ({ cor, dif: deltaE(lab, l) }))
        .sort((p, q) => p.dif - q.dif)
        .slice(0, 5),
    );
  };

  /** Desenha a foto reduzida (até 900 px) e já mede o meio, para mostrar algo na hora. */
  const carregar = (arquivo: File) => {
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => {
      const escala = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight));
      setFoto(url);
      requestAnimationFrame(() => {
        const tela = telaRef.current;
        if (!tela) return;
        tela.width = Math.max(1, Math.round(img.naturalWidth * escala));
        tela.height = Math.max(1, Math.round(img.naturalHeight * escala));
        tela.getContext("2d", { willReadFrequently: true })?.drawImage(img, 0, 0, tela.width, tela.height);
        medir(0.5, 0.5);
      });
    };
    img.src = url;
    rastrear("cor_pela_foto");
  };

  const fechar = () => {
    if (foto) URL.revokeObjectURL(foto);
    setFoto(null);
    setPonto(null);
    setAchadas([]);
    setEscolhida(null);
    if (arquivoRef.current) arquivoRef.current.value = "";
  };

  return (
    <>
      <button
        type="button"
        onClick={() => arquivoRef.current?.click()}
        disabled={!catalogo}
        className={`${className} disabled:opacity-60`}
      >
        {emoji ? (
          <span aria-hidden="true" className="text-[1.35em] leading-none">
            📷
          </span>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
        )}
        Achar a cor pela foto
      </button>
      <input
        ref={arquivoRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) carregar(f);
        }}
      />

      <dialog
        ref={dialogoRef}
        onClose={fechar}
        aria-labelledby="cor-foto-titulo"
        className="m-auto w-[min(34rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-1.5rem)] overflow-auto rounded-2xl bg-carvao p-0 text-giz backdrop:bg-black/70"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-carvao px-4 py-3">
          <p id="cor-foto-titulo" className="titulo text-lg">
            Toque na cor da foto
          </p>
          <button
            type="button"
            onClick={() => dialogoRef.current?.close()}
            className="grid size-10 place-items-center rounded-full ring-1 ring-giz/25 hover:bg-giz hover:text-carvao"
            aria-label="Fechar"
          >
            ✕
          </button>
        </div>
        <div className="px-4 pb-4">
          <div className="relative mx-auto w-fit max-w-full overflow-hidden rounded-xl">
            <canvas
              ref={telaRef}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                medir((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
              }}
              className="block h-auto max-h-[45dvh] w-auto max-w-full cursor-crosshair"
            />
            {ponto && amostra ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute size-9 -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-white shadow-[0_0_0_6px_rgb(0_0_0/0.35)]"
                style={{ left: `${ponto.x * 100}%`, top: `${ponto.y * 100}%`, background: amostra }}
              />
            ) : null}
          </div>

          <p className="mt-3 text-sm text-giz/70">As cores do catálogo mais próximas da foto:</p>
          <ul className="mt-2 grid gap-2">
            {achadas.map(({ cor, dif }, i) => (
              <li key={`${cor.marca}-${cor.nome}-${cor.codigo}`}>
                <button
                  type="button"
                  onClick={() => setEscolhida(cor)}
                  className="flex w-full items-center gap-3 rounded-xl bg-grafite p-2.5 text-left ring-1 ring-giz/10 transition-colors hover:ring-amarelo"
                >
                  <span
                    className="size-11 flex-none rounded-lg ring-1 ring-white/15"
                    style={{ background: cor.hex }}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">
                      {cor.nome}
                      {i === 0 ? (
                        <span className="ml-2 text-xs font-bold text-amarelo">mais parecida</span>
                      ) : null}
                    </span>
                    <span className="block text-xs text-giz/65">
                      {nomeMarca(cor.marca)}
                      {cor.codigo ? ` · ${cor.codigo}` : ""} ·{" "}
                      {dif < 2 ? "quase igual" : dif < 5 ? "bem parecida" : "parecida"}
                    </span>
                  </span>
                  <span className="flex-none text-sm font-bold text-amarelo">Usar</span>
                </button>
              </li>
            ))}
          </ul>
          {/* o aviso curto fica colado nas cores: se a pessoa der print, ele sai junto */}
          <p
            role="note"
            className="mt-2 flex gap-2 rounded-xl bg-amarelo/12 px-3 py-2.5 text-xs font-semibold leading-relaxed text-amarelo ring-1 ring-amarelo/35"
          >
            <span aria-hidden="true">⚠️</span>
            <span>Resultado aproximado. A cor muda conforme o celular, a tela e a luz.</span>
          </p>

          {/* o aviso completo fica guardado: abre só para quem quiser ler */}
          <details className="mt-3 text-xs leading-relaxed text-giz/70">
            <summary className="cursor-pointer font-semibold text-giz/85 underline underline-offset-4">
              Por que a cor pode mudar?
            </summary>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              <li>
                O resultado é uma sugestão aproximada, calculada a partir da foto, e não substitui a
                conferência da cor na loja.
              </li>
              <li>
                A cor da foto muda conforme a luz do ambiente, a câmera, o flash, os filtros e o padrão de cor
                de cada celular.
              </li>
              <li>
                Cada tela mostra as cores de um jeito. A cor vista aqui pode não ser igual à vista a olho nu
                nem à tinta aplicada.
              </li>
              <li>
                Na parede, a cor final também varia com a superfície, a textura, o acabamento (fosco,
                acetinado ou brilho), o número de demãos e a iluminação do local.
              </li>
              <li>
                A tinta é tingida sob medida. Antes de pedir, confira a cor no leque da loja ou com a nossa
                equipe pelo WhatsApp.
              </li>
              <li>A foto não é enviada nem guardada: fica só no seu aparelho.</li>
            </ul>
          </details>
        </div>

        {/* ao tocar em "Usar": o aviso de conferir na loja, antes de levar a cor para a parede */}
        {escolhida ? (
          <div
            role="alertdialog"
            aria-labelledby="cor-foto-confere"
            className="sticky bottom-0 z-20 border-t border-amarelo/40 bg-carvao px-4 pt-4 pb-5 shadow-[0_-20px_40px_rgb(0_0_0/0.55)]"
          >
            <div className="flex items-center gap-3">
              <span
                className="size-11 flex-none rounded-lg ring-1 ring-white/15"
                style={{ background: escolhida.hex }}
              />
              <p id="cor-foto-confere" className="font-semibold">
                {escolhida.nome}
                <span className="block text-xs font-normal text-giz/65">{nomeMarca(escolhida.marca)}</span>
              </p>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-giz/85">
              <strong className="text-amarelo">Antes de tingir,</strong> confira esta cor no leque da loja. Na
              parede ela pode ficar diferente da tela.
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setEscolhida(null)}
                className="flex-1 rounded-full py-2.5 text-sm font-semibold ring-1 ring-giz/25 hover:bg-giz/10"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={() => {
                  onEscolher(escolhida);
                  dialogoRef.current?.close();
                }}
                className="botao botao-amarelo botao-sm flex-[2]"
              >
                Entendi, ver na parede
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
