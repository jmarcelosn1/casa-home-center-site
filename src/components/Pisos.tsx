import { Fragment, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ACABAMENTOS,
  type AcabamentoId,
  areaPeca,
  buscarPisos,
  ehBranca,
  LOCAIS,
  type LocalId,
  nomeAcabamento,
  PRODUTOS,
  type Produto,
  SOBRA,
  TIPOS,
  type TipoId,
  tamanhoPadrao,
  tamanhosDaPeca,
  tamanhosDe,
  trafego,
} from "@/data/pisos";
import { abrirWhatsApp, MENSAGEM } from "@/lib/contato";
import { useEstoque } from "@/lib/estoque";
import { useAviso } from "@/lib/eventos";
import { usePecasDaLoja } from "@/lib/pecas";
import { rastrear } from "@/lib/rastreio";
import { cn } from "@/lib/utils";
import {
  IconeAmpliar,
  IconeCubo,
  IconeDeCima,
  IconeFechar,
  IconeGirar,
  IconeLupa,
  IconeRasante,
  IconeWhatsApp,
} from "./Icones";
import { Voltar } from "./Voltar";

/*
  Pisos, do jeito que a loja divide: 1) tipo (porcelanato, piso ou revestimento), 2) tamanho e
  3) acabamento, que funciona como filtro (escolhe 61 × 61, toca em "Brilhante" e aparecem só os
  brilhantes). Os filtros ficam numa barra enxuta em cima da grade; a busca por nome ou código vale
  para todos os tipos e tamanhos de uma vez. As peças em estoque (marcadas no painel public/admin.html)
  vêm primeiro; as outras ficam embaixo da linha "Para pedido". A peça escolhida aparece na lajota em
  3D, e o pedido vai para o WhatsApp com a metragem certa.
*/
const numero = (n: number, casas = 1) =>
  n.toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: casas });

/** Quantas peças a grade mostra de cada vez (o resto vem no "Ver mais"). */
const LOTE = 24;

const chip =
  "min-h-9 flex-none rounded-full bg-giz px-3 text-[0.8125rem] font-semibold whitespace-nowrap ring-1 ring-carvao/12 transition-colors hover:ring-carvao/40 aria-pressed:bg-carvao aria-pressed:text-giz aria-pressed:ring-carvao";
const rotuloMini = "text-[0.6875rem] font-bold tracking-[0.1em] text-mudo uppercase";

/** Uma linha de filtro: o nome à esquerda e as opções rolando de lado no celular (sem quebrar linha). */
function Linha({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <fieldset className="mt-2.5 min-w-0">
      <legend className="sr-only">{rotulo}</legend>
      {/* a legenda não entra no flex, por isso o nome visível é um span à parte */}
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className={cn(rotuloMini, "w-[5.5rem] flex-none")}>
          {rotulo}
        </span>
        <div className="rolagem-x -mr-4 flex min-w-0 flex-1 gap-1.5 py-0.5 pr-4 [mask-image:linear-gradient(90deg,#000_calc(100%-1.75rem),transparent)] sm:mr-0 sm:flex-wrap sm:pr-0 sm:[mask-image:none]">
          {children}
        </div>
      </div>
    </fieldset>
  );
}

/*
  A peça em 3D, parada (nada de cenário nem animação: leve no celular). É a foto da própria peça,
  recortada na proporção do tamanho (61 × 120 fica comprida, 61 × 61 quadrada), deitada em
  perspectiva sobre uma bancada, com a espessura nas bordas, vista de quatro ângulos.
  Um único transform CSS num elemento pequeno, que todo navegador desenha igual. Nada fica por cima
  da imagem: nome, tamanhos e situação ficam embaixo.
*/
/**
  Os pontos de vista da peça: o mesmo transform com outros números, para a troca deslizar.
  giro: a peça deitada no chão, vista de cima (as quadradas e as de foto deitada).
  giroEmPe: a peça em pé, como na parede, virada um pouco de lado. É como fica a peça de foto em pé
  (quase todas as retangulares): igual à imagem ampliada, só que com profundidade. Deitada no chão,
  a peça alta ficava achatada e torta, e o desenho parecia virado.
*/
export type Angulo = "3d" | "cima" | "rasante" | "lado";
const ANGULOS: { id: Angulo; nome: string; Icone: typeof IconeCubo; giro: string; giroEmPe: string }[] = [
  {
    id: "3d",
    nome: "3D",
    Icone: IconeCubo,
    giro: "rotateX(52deg) rotateZ(-24deg) scale(1)",
    giroEmPe: "rotateX(10deg) rotateY(-30deg) scale(1)",
  },
  {
    id: "cima",
    nome: "De cima",
    Icone: IconeDeCima,
    giro: "rotateX(0deg) rotateZ(0deg) scale(0.8)",
    giroEmPe: "rotateX(0deg) rotateY(0deg) scale(0.9)",
  },
  {
    id: "rasante",
    nome: "Rasante",
    Icone: IconeRasante,
    giro: "rotateX(70deg) rotateZ(0deg) scale(1.05)",
    giroEmPe: "rotateX(4deg) rotateY(-62deg) scale(1)",
  },
];
// "Girar" não é um ângulo pronto: é o controle deslizante embaixo da peça (e o arrasto na própria peça)

const fotoGrande = (p: Produto) => (p.foto ? `/img/${p.foto.replace("pisos/", "pisos/peca/")}.webp` : null);

function Lajota({
  peca,
  angulo,
  voltas,
  onGirar,
  onGirarFim,
  faceRef,
  onAmpliar,
}: {
  peca: Produto;
  angulo: Angulo;
  /** Quanto a peça está girada no próprio plano, em graus (o "Girar"). */
  voltas: number;
  /** Durante o arrasto: gira direto na peça (sem redesenhar a seção, que trava no celular). */
  onGirar: (graus: number) => void;
  /** Soltou: guarda o giro final. */
  onGirarFim: () => void;
  /** A face da peça (o elemento que gira), para o giro mexer nela direto. */
  faceRef: React.RefObject<HTMLDivElement | null>;
  onAmpliar: () => void;
}) {
  const [a, b] = peca.formato.split("×").map((n) => Number.parseFloat(n) || 1);
  // a peça fica no mesmo sentido da foto do fabricante (igual quando a foto é aberta): em pé se a foto é
  // em pé (quase todas as retangulares), deitada se não. Em pé ela tem o formato de verdade (a régua
  // 20 × 120 é 1:6, igual à foto); deitada, a largura da caixa só comporta até 1:3,2
  const largo = Math.max(a, b);
  const curto = Math.min(a, b);
  const emPe = !!peca.emPe && largo / curto > 1.15;
  const proporcao = Math.min(largo / curto, emPe ? 7 : 3.2);
  const largura = proporcao >= 1.6 ? 78 : 58; // % da caixa (peça deitada)
  // em pé, quem manda é a altura da caixa (unidade cqh): sobra espaço para a perspectiva e a flutuação
  const ALTURA_EM_PE = 76;
  const larguraPe = ALTURA_EM_PE / proporcao; // em cqh
  const src = fotoGrande(peca);
  const pose = ANGULOS.find((x) => x.id === angulo) ?? ANGULOS[0];
  const giro = emPe ? pose.giroEmPe : pose.giro;
  const ref = useRef<HTMLButtonElement>(null);
  // arrastar a peça para o lado gira ela junto com o dedo; um arrasto não conta como toque (não amplia)
  const arrasto = useRef<{ x: number; total: number } | null>(null);
  const arrastou = useRef(false);

  // fora da tela a flutuação para (economiza bateria, principalmente no iPhone em economia de energia)
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-fora", !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => {
        if (arrastou.current) {
          arrastou.current = false;
          return;
        }
        onAmpliar();
      }}
      onPointerDown={(e) => {
        arrasto.current = { x: e.clientX, total: 0 };
        arrastou.current = false;
      }}
      onPointerMove={(e) => {
        const a = arrasto.current;
        if (!a) return;
        const dx = e.clientX - a.x;
        a.x = e.clientX;
        a.total += Math.abs(dx);
        if (a.total > 8) {
          if (!arrastou.current) {
            arrastou.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          onGirar(dx * 0.7);
        }
      }}
      onPointerUp={() => {
        arrasto.current = null;
        if (arrastou.current) onGirarFim();
      }}
      onPointerCancel={() => {
        arrasto.current = null;
        if (arrastou.current) onGirarFim();
      }}
      disabled={!src}
      aria-label={`${peca.nome}, ${peca.formato} cm, ${nomeAcabamento(peca.acabamento).toLowerCase()}. Ver a foto ampliada`}
      className="lajota-caixa group relative grid aspect-[16/10] [container-type:size] w-full cursor-zoom-in touch-pan-y place-items-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,#3a3d42,#18181a_75%)] select-none disabled:cursor-default lg:aspect-[4/3] lg:max-h-[calc(100svh-var(--header-h)-15.5rem)] deitado:aspect-auto deitado:h-[max(12rem,calc(100svh-var(--header-h)-5.5rem))]"
    >
      {/* o aviso de que dá para ampliar: no canto da caixa, fora da peça (nada cobre a peça) */}
      {src ? (
        <span
          aria-hidden="true"
          className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1.5 rounded-full bg-giz/12 px-2.5 py-1 text-[0.6875rem] font-semibold text-giz/85 ring-1 ring-giz/20 transition-colors group-hover:bg-giz group-hover:text-carvao sm:top-3.5 sm:right-3.5"
        >
          <IconeAmpliar tamanho={12} />
          Ampliar
        </span>
      ) : null}
      {/* sombra no chão (gradiente pronto, sem desfoque animado): encolhe quando a peça sobe */}
      <span
        aria-hidden="true"
        className="lajota-sombra absolute top-[62%] left-1/2 h-[18%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(0_0_0/0.55),transparent)]"
        style={
          emPe
            ? // em pé, a sombra fica no pé da peça (o meio da caixa mais meia altura da peça)
              {
                width: `${Math.round(larguraPe + 30)}cqh`,
                top: `calc(50% + ${ALTURA_EM_PE / 2 - 6}cqh)`,
                height: "12%",
              }
            : { width: `${largura + 10}%` }
        }
      />
      {/* a peça flutua devagar (só CSS, sem script); o ângulo é um transform que desliza na troca */}
      <div className="lajota-flutua relative grid w-full place-items-center">
        <div
          key={peca.id}
          ref={faceRef}
          data-giro={giro}
          className="relative transition-transform duration-500 ease-(--ease-saida) will-change-transform"
          style={{
            width: emPe ? `${larguraPe.toFixed(2)}cqh` : `${largura}%`,
            aspectRatio: emPe ? `1 / ${proporcao}` : `${proporcao}`,
            transform: `perspective(1100px) ${giro} rotateZ(${voltas}deg)`,
          }}
        >
          {/* a espessura: bordas empilhadas por baixo da face */}
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-[3px]"
            style={{
              background: peca.base,
              boxShadow: Array.from(
                { length: 9 },
                (_, i) => `0 ${i + 1}px 0 ${i > 6 ? "#7d776f" : "#cfc8bc"}`,
              ).join(","),
            }}
          />
          {src ? (
            <img
              src={src}
              alt=""
              decoding="async"
              className={cn(
                "absolute inset-0 size-full rounded-[3px] object-cover",
                ehBranca(peca) && "foto-branca",
              )}
            />
          ) : null}
          {ehBranca(peca) ? (
            <span
              aria-hidden="true"
              className="reflexo reflexo-lajota rounded-[3px]"
              data-acab={peca.acabamento}
              data-angulo={angulo}
            />
          ) : null}
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-[3px] ring-1 ring-black/15 ring-inset"
          />
        </div>
      </div>
    </button>
  );
}

type Vista = "peca" | "ambiente";
const VISTAS: readonly [Vista, string][] = [
  ["peca", "A peça"],
  ["ambiente", "No ambiente"],
];

/**
  A foto da peça grande, por cima da página (dialog nativo: Esc e o botão voltar fecham), e a foto do
  fabricante com a peça instalada. Nas peças de cor lisa (a foto da peça é de uma cor só, como as
  Bianco) ela já abre no ambiente, que é onde dá para ver a peça de verdade.
*/
function FotoAmpliada({ peca, aberta, onFechar }: { peca: Produto; aberta: boolean; onFechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [vista, setVista] = useState<Vista>("peca");
  const [perto, setPerto] = useState(false);
  // a foto nunca é esticada além do tamanho real (esticar borra): aproximar mostra a foto em 100%, e só
  // aparece quando ela é maior do que o espaço na tela
  const [cabe, setCabe] = useState(true);
  const noAmbiente = vista === "ambiente" && peca.ambiente;
  const src = noAmbiente ? `/img/${peca.ambiente}.webp` : fotoGrande(peca);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a vista inicial só é escolhida ao abrir
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberta && !d.open) {
      setVista(peca.lisa && peca.ambiente ? "ambiente" : "peca");
      setPerto(false);
      setCabe(true);
      d.showModal();
    } else if (!aberta && d.open) d.close();
  }, [aberta]);

  const trocarVista = (v: Vista) => {
    setVista(v);
    setPerto(false);
    setCabe(true);
    rastrear("piso_vista", { vista: v });
  };

  const medir = (img: HTMLImageElement) =>
    setCabe(img.naturalWidth <= img.clientWidth * 1.1 && img.naturalHeight <= img.clientHeight * 1.1);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: o clique fora fecha; no teclado o Esc já fecha o dialog
    <dialog
      ref={ref}
      onClose={onFechar}
      onClick={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
      aria-label={`Foto da peça ${peca.nome}`}
      className="m-auto w-[min(94vw,56rem)] max-w-none overflow-hidden rounded-3xl bg-carvao p-0 text-giz shadow-2xl backdrop:bg-black/80"
    >
      <div className="flex items-center gap-3 px-4 py-3 sm:px-5 deitado:py-2">
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold leading-tight">{peca.nome}</p>
          <p className="truncate text-xs text-giz/65">
            {peca.formato} cm · {nomeAcabamento(peca.acabamento)}
          </p>
        </div>
        {/* celular deitado: as abas sobem para a linha do título (sobra altura para a foto) */}
        {peca.ambiente ? (
          <fieldset
            aria-label="Qual foto ver"
            className="m-0 hidden min-w-0 gap-1 rounded-full border-0 bg-giz/8 p-1 ring-1 ring-giz/10 deitado:flex"
          >
            {VISTAS.map(([v, nome]) => (
              <button
                key={v}
                type="button"
                aria-pressed={vista === v}
                onClick={() => trocarVista(v)}
                className="min-h-9 rounded-full px-3.5 text-xs font-semibold whitespace-nowrap text-giz/70 transition-colors hover:text-giz aria-pressed:bg-giz aria-pressed:text-carvao"
              >
                {nome}
              </button>
            ))}
          </fieldset>
        ) : null}
        <button
          type="button"
          onClick={onFechar}
          aria-label="Fechar a foto"
          className="grid size-10 flex-none place-items-center rounded-full bg-giz/12 transition-colors hover:bg-giz/20 active:scale-95"
        >
          <IconeFechar tamanho={18} />
        </button>
      </div>
      {peca.ambiente ? (
        <div className="px-4 pb-3 sm:px-5 deitado:hidden">
          <fieldset
            aria-label="Qual foto ver"
            className="m-0 flex min-w-0 gap-1 rounded-full border-0 bg-giz/8 p-1 ring-1 ring-giz/10 sm:inline-flex"
          >
            {VISTAS.map(([v, nome]) => (
              <button
                key={v}
                type="button"
                aria-pressed={vista === v}
                onClick={() => trocarVista(v)}
                className="min-h-9 flex-1 rounded-full px-3.5 text-xs font-semibold whitespace-nowrap text-giz/70 transition-colors hover:text-giz aria-pressed:bg-giz aria-pressed:text-carvao sm:flex-none"
              >
                {nome}
              </button>
            ))}
          </fieldset>
        </div>
      ) : null}
      <div
        className={cn(
          "max-h-[calc(100dvh-12.5rem)] overflow-auto overscroll-contain bg-cimento-2 p-3 sm:p-5 deitado:max-h-[calc(100dvh-5rem)] deitado:p-2",
          perto ? "" : "grid place-items-center",
        )}
      >
        {src && aberta ? (
          <button
            type="button"
            disabled={cabe && !perto}
            onClick={() => setPerto((v) => !v)}
            aria-label={
              cabe && !perto ? undefined : perto ? "Afastar a foto" : "Ver a foto no tamanho original"
            }
            className={cn(
              "block",
              perto ? "w-max cursor-zoom-out" : "max-w-full cursor-zoom-in disabled:cursor-default",
            )}
          >
            <img
              src={src}
              alt={
                noAmbiente
                  ? `Piso ${peca.nome} instalado num ambiente, foto do fabricante`
                  : `Peça ${peca.nome} vista de frente`
              }
              decoding="async"
              onLoad={(e) => medir(e.currentTarget)}
              className={cn(
                "block rounded-[3px] shadow-[0_0_0_1px_rgb(0_0_0/0.1),0_10px_24px_-12px_rgb(0_0_0/0.5)]",
                perto
                  ? "max-w-none"
                  : "h-auto max-h-[calc(100dvh-17.5rem)] w-auto max-w-full deitado:max-h-[calc(100dvh-6.5rem)]",
              )}
            />
          </button>
        ) : null}
      </div>
      <p className="px-4 py-2.5 text-xs text-giz/60 sm:px-5 deitado:hidden">
        {noAmbiente
          ? "Foto do fabricante com a peça instalada."
          : peca.lisa
            ? "Peça de cor lisa: a foto do fabricante mostra só a cor."
            : cabe
              ? "Foto da peça no tamanho original."
              : perto
                ? "Foto no tamanho original. Toque para ver inteira."
                : "Toque na foto para ver no tamanho original."}{" "}
        A cor exata você confere na peça, na loja.
      </p>
    </dialog>
  );
}

function Cartao({
  p,
  ativo,
  emEstoque,
  onClick,
}: {
  p: Produto;
  ativo: boolean;
  emEstoque: boolean | null;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      onClick={onClick}
      className="group min-w-0 overflow-hidden rounded-xl bg-giz text-left ring-1 ring-carvao/12 transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:ring-carvao/40 hover:shadow-[0_10px_20px_-12px_rgb(0_0_0/0.35)] active:scale-[0.97] aria-pressed:ring-3 aria-pressed:ring-amarelo"
    >
      {/*
        a peça como amostra sobre a bancada cinza, com borda e sombra: uma peça branca lisa de verdade
        (as Bianco, por exemplo) aparece como peça, e não como um cartão vazio
      */}
      <span className="block aspect-square bg-cimento-2 p-2">
        <span
          className="relative block size-full overflow-hidden rounded-[3px] shadow-[0_0_0_1px_rgb(0_0_0/0.1),0_1px_2px_rgb(0_0_0/0.18),0_8px_14px_-8px_rgb(0_0_0/0.45)]"
          style={{ background: p.base }}
        >
          {p.foto ? (
            <img
              src={`/img/${p.foto}.webp`}
              alt=""
              width={160}
              height={160}
              loading="lazy"
              decoding="async"
              className={cn("size-full object-cover", ehBranca(p) && "foto-branca")}
            />
          ) : null}
          {ehBranca(p) ? <span aria-hidden="true" className="reflexo" data-acab={p.acabamento} /> : null}
        </span>
      </span>
      <span className="block px-2 pt-1.5 text-[0.8125rem] leading-tight font-semibold break-words">
        {p.nome}
      </span>
      {/* os selos ficam no texto, nunca por cima da foto da peça: em estoque (verde) e lançamento */}
      {emEstoque || p.lancamento ? (
        <span className="mx-2 mt-1 flex flex-wrap gap-1">
          {emEstoque ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-zap-escuro px-1.5 py-0.5 text-[0.625rem] leading-none font-bold text-giz">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-giz" />
              Em estoque
            </span>
          ) : null}
          {p.lancamento ? (
            <span className="inline-block rounded-full bg-amarelo px-1.5 py-0.5 text-[0.625rem] leading-none font-bold text-carvao">
              Lançamento
            </span>
          ) : null}
        </span>
      ) : null}
      <span className="block px-2 pt-0.5 pb-2 text-[0.6875rem] leading-tight text-mudo">
        <strong className="font-bold text-texto tabular-nums">{p.formato} cm</strong> ·{" "}
        {nomeAcabamento(p.acabamento)}
      </span>
    </button>
  );
}

export function Pisos() {
  const id = useId();
  const estoque = useEstoque();
  // as peças que a loja cadastrou pelo painel entram no catálogo quando chegam (e a seção redesenha)
  const versaoPecas = usePecasDaLoja();
  const [tipo, setTipo] = useState<TipoId>("porcelanato");
  const [tamanho, setTamanho] = useState(() => tamanhoPadrao("porcelanato"));
  const [filtro, setFiltro] = useState<AcabamentoId | null>(null);
  const [soEstoque, setSoEstoque] = useState(false);
  const [busca, setBusca] = useState("");
  const [escolhidoId, setEscolhido] = useState<string | null>(null);
  const [angulo, setAngulo] = useState<Angulo>("3d");
  const [voltas, setVoltas] = useState(0);
  /*
    Girar sem travar no celular: enquanto a pessoa arrasta (a peça ou a bolinha), o giro vai direto na
    peça e no controle, sem redesenhar a seção inteira (as 398 peças, os filtros); o estado só é guardado
    quando ela solta. A transição da peça fica desligada durante o arrasto, para seguir o dedo.
  */
  const giroDoAngulo = ANGULOS.find((x) => x.id === angulo)?.giro ?? ANGULOS[0].giro;
  const faceRef = useRef<HTMLDivElement>(null);
  const controleRef = useRef<HTMLInputElement>(null);
  const voltasAgora = useRef(0);
  useEffect(() => {
    voltasAgora.current = voltas;
  }, [voltas]);
  const mostrarGiro = (graus: number) => {
    const v = ((graus % 360) + 360) % 360;
    voltasAgora.current = v;
    const face = faceRef.current;
    if (face) {
      face.style.transition = "none";
      // a pose vem da própria peça (em pé ou deitada, ver ANGULOS)
      face.style.transform = `perspective(1100px) ${face.dataset.giro ?? giroDoAngulo} rotateZ(${v}deg)`;
    }
    const c = controleRef.current;
    if (c) {
      c.value = String(Math.round(v));
      c.style.setProperty("--p", `${(v / 359) * 100}%`);
      c.setAttribute("aria-valuetext", `${Math.round(v)} graus`);
    }
  };
  const girar = (graus: number) => mostrarGiro(voltasAgora.current + graus);
  const girarFim = () => {
    if (faceRef.current) faceRef.current.style.transition = "";
    setVoltas(voltasAgora.current);
  };
  // a vitrine (a peça em 3D) e a grade, para o botão "Voltar ao início"
  const vitrineRef = useRef<HTMLDivElement>(null);
  const gradeRef = useRef<HTMLDivElement>(null);
  const [ampliada, setAmpliada] = useState(false);
  const [local, setLocal] = useState<LocalId>("sala");
  const [area, setArea] = useState("");
  // quantas vezes a pessoa pediu "ver mais" (zera sozinho quando os filtros mudam: ver `chave`)
  const [mais, setMais] = useState({ chave: "", n: 0 });

  const buscando = busca.trim().length > 0;
  // "Só em estoque" mostra tudo o que a loja tem desse tipo, de todos os tamanhos juntos, separados
  // por tamanho (cada grupo com o tamanho escrito em cima)
  const misturado = soEstoque && !!estoque && !buscando;
  // biome-ignore lint/correctness/useExhaustiveDependencies: versaoPecas refaz a lista quando as peças da loja chegam
  const tamanhos = useMemo(() => tamanhosDe(tipo), [tipo, versaoPecas]);
  // a busca vale para tudo; sem busca, vale o tipo e o tamanho escolhidos (ou todos, no estoque)
  // biome-ignore lint/correctness/useExhaustiveDependencies: versaoPecas refaz a lista quando as peças da loja chegam
  const base = useMemo(
    () =>
      buscando
        ? buscarPisos(busca)
        : misturado
          ? PRODUTOS.filter((p) => p.tipo === tipo && estoque?.has(p.id))
          : PRODUTOS.filter((p) => p.tipo === tipo && p.formato === tamanho),
    [buscando, busca, tipo, tamanho, misturado, estoque, versaoPecas],
  );
  // só os acabamentos que existem nessa seleção aparecem como filtro
  const acabamentos = ACABAMENTOS.filter((a) => base.some((p) => p.acabamento === a.id));
  // os lançamentos dos fabricantes vêm primeiro (em estoque e para pedido, cada grupo na sua ordem);
  // no estoque de todos os tamanhos, antes vem o tamanho, do menor para o maior
  const filtrados = base
    .filter((p) => !filtro || p.acabamento === filtro)
    .sort(
      (a, b) =>
        (misturado ? areaPeca(a.formato) - areaPeca(b.formato) || a.formato.localeCompare(b.formato) : 0) ||
        Number(b.lancamento) - Number(a.lancamento),
    );
  const temEstoque = (p: Produto) => (estoque ? estoque.has(p.id) : null);
  const naLoja = estoque ? filtrados.filter((p) => estoque.has(p.id)) : [];
  const paraPedido = estoque ? filtrados.filter((p) => !estoque.has(p.id)) : filtrados;
  const lista = soEstoque && estoque ? naLoja : [...naLoja, ...paraPedido];
  const chave = [tipo, misturado ? "todos" : tamanho, filtro, soEstoque, busca.trim()].join("|");
  const limite = mais.chave === chave ? LOTE * (mais.n + 1) : LOTE;
  const visiveis = lista.slice(0, limite);
  const temFiltro = filtro !== null || soEstoque || buscando;

  const peca = lista.find((p) => p.id === escolhidoId) ?? lista[0] ?? base[0] ?? PRODUTOS[0];
  const acab = ACABAMENTOS.find((a) => a.id === peca.acabamento) ?? ACABAMENTOS[0];
  const lugar = LOCAIS.find((l) => l.id === local) ?? LOCAIS[0];
  const ruim =
    lugar.evitar === peca.acabamento || (lugar.evitar === "polido" && peca.acabamento === "brilhante");
  const nomeTipo = TIPOS.find((t) => t.id === peca.tipo)?.nome ?? "Piso";
  const situacao = temEstoque(peca);
  const uso = trafego(peca);

  const m2 = Number.parseFloat(area.replace(",", "."));
  const temArea = Number.isFinite(m2) && m2 > 0 && m2 < 100000;
  const [lado1, lado2] = peca.formato.split("×").map((n) => Number.parseFloat(n));
  // toFixed tira o resto do ponto flutuante (25 × 1,1 = 27,500000000000004) antes de arredondar para cima
  const comSobra = temArea ? Math.ceil(Number((m2 * (1 + SOBRA) * 10).toFixed(6))) / 10 : 0;
  const nPecas = temArea ? Math.ceil(comSobra / ((lado1 * lado2) / 10000)) : 0;

  // o acabamento filtrado continua valendo ao trocar tipo ou tamanho, se existir lá
  const manterFiltro = (t: TipoId, f: string) =>
    setFiltro((a) =>
      a && PRODUTOS.some((p) => p.tipo === t && p.formato === f && p.acabamento === a) ? a : null,
    );
  const trocarTipo = (t: TipoId) => {
    const f = tamanhoPadrao(t);
    setTipo(t);
    setTamanho(f);
    manterFiltro(t, f);
    setBusca("");
    setEscolhido(null);
    rastrear("ver_piso", { tipo: t });
  };
  const trocarTamanho = (f: string) => {
    setTamanho(f);
    manterFiltro(tipo, f);
    setEscolhido(null);
  };
  const trocarFiltro = (a: AcabamentoId | null) => {
    setFiltro(a);
    setEscolhido(null);
  };
  const limpar = () => {
    setFiltro(null);
    setSoEstoque(false);
    setBusca("");
    setEscolhido(null);
  };
  const escolher = (p: Produto) => {
    setEscolhido(p.id);
    // achada na busca (ou no estoque de todos os tamanhos): guarda o tipo e o tamanho dela, para
    // continuar à vista quando a busca ou o filtro sair
    if (buscando || misturado) {
      setTipo(p.tipo);
      setTamanho(p.formato);
    }
  };

  // um piso tocado na busca do início abre aqui, já escolhido
  useAviso("casa:piso", ({ id: pedido }) => {
    const p = PRODUTOS.find((x) => x.id === pedido);
    if (!p) return;
    setTipo(p.tipo);
    setTamanho(p.formato);
    setFiltro(null);
    setSoEstoque(false);
    setBusca("");
    setEscolhido(p.id);
  });

  // "Ver todas" na busca do início: o catálogo abre já buscando o mesmo texto
  useAviso("casa:busca-piso", ({ texto, soEstoque: so }) => {
    setBusca(texto);
    setFiltro(null);
    setSoEstoque(so);
    setEscolhido(null);
  });

  const ampliar = () => {
    setAmpliada(true);
    rastrear("piso_ampliar", { piso: peca.nome });
  };

  const pedir = () => {
    const piso = [
      `${nomeTipo} · ${peca.nome}`,
      `${peca.formato} cm · ${acab.nome.toLowerCase()}`,
      situacao === null ? "" : situacao ? "Vi no site que tem em estoque." : "Vi no site que é para pedido.",
      `Para: ${lugar.nome.toLowerCase()}`,
    ]
      .filter(Boolean)
      .join("\n");
    const metragem = temArea
      ? `${numero(m2)} m² (${numero(comSobra)} m² com ${SOBRA * 100}% de sobra, cerca de ${nPecas} peças)`
      : "";
    abrirWhatsApp(MENSAGEM.piso(piso, metragem), "pisos");
  };

  // as duas faixas da grade: "Em estoque" no começo e "Para pedido" onde o estoque acaba
  const faixa = (i: number) => {
    if (!estoque) return null;
    // no estoque de todos os tamanhos: um título a cada tamanho novo, com quantas peças tem dele
    if (misturado) {
      const f = lista[i]?.formato;
      if (!f || (i > 0 && lista[i - 1].formato === f)) return null;
      const n = lista.filter((p) => p.formato === f).length;
      return (
        <p
          key={`tam-${f}`}
          className={cn(rotuloMini, "col-span-full flex items-center gap-2 text-zap-escuro", i > 0 && "mt-3")}
        >
          <span className="rounded-full bg-carvao px-2.5 py-1 text-xs tracking-normal text-giz tabular-nums normal-case">
            {f} cm
          </span>
          Em estoque · {n}
          <span className="h-px flex-1 bg-carvao/10" aria-hidden="true" />
        </p>
      );
    }
    if (i === 0 && naLoja.length)
      return (
        <p key="faixa-estoque" className={cn(rotuloMini, "col-span-full text-zap-escuro")}>
          Em estoque · {naLoja.length}
        </p>
      );
    if (i === naLoja.length && !soEstoque && paraPedido.length)
      return (
        <p
          key="faixa-pedido"
          className={cn(rotuloMini, "col-span-full mt-2 flex items-center gap-3 text-texto")}
        >
          <span className="h-px flex-1 bg-amarelo" aria-hidden="true" />
          Para pedido · {paraPedido.length}
          <span className="h-px flex-1 bg-amarelo" aria-hidden="true" />
        </p>
      );
    return null;
  };

  return (
    <section id="pisos" aria-labelledby="pisos-titulo" className="overflow-clip bg-cimento">
      <div className="contorno py-16 sm:py-24">
        <div className="largura">
          <div className="revela">
            <p className="rotulo text-mudo">Pisos, porcelanatos e revestimentos</p>
            <h2 id="pisos-titulo" className="titulo mt-4 text-[clamp(2.8rem,8.4vw,6.2rem)]">
              Pise no que é{" "}
              <span className="relative inline-block">
                <span className="relative z-10">bonito.</span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-[-0.06em] bottom-[0.06em] h-[0.32em] -rotate-1 bg-amarelo"
                />
              </span>
            </h2>
            <p className="texto-apoio mt-5 max-w-[46ch] text-mudo">
              Escolha o tipo, o tamanho e o acabamento, veja a peça e peça o orçamento já com a metragem.
            </p>
          </div>

          <div className="revela mt-10 grid grid-cols-1 overflow-clip rounded-3xl bg-giz shadow-[0_30px_80px_-40px_rgb(0_0_0/0.45)] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            {/*
              no computador a peça fica presa no alto da tela enquanto a pessoa desce pela grade de pisos, e
              solta quando a grade acaba; no celular ela fica no lugar dela (o botão "Voltar ao início" traz
              de volta)
            */}
            <div className="max-lg:contents lg:sticky lg:top-(--header-h) lg:self-start">
              <div ref={vitrineRef} className="scroll-mt-(--header-h) bg-carvao">
                {/* só a peça na imagem: nada por cima dela */}
                <Lajota
                  peca={peca}
                  angulo={angulo}
                  voltas={voltas}
                  onGirar={girar}
                  onGirarFim={girarFim}
                  faceRef={faceRef}
                  onAmpliar={ampliar}
                />
                <div className="flex items-center gap-3 px-4 py-2.5 text-giz sm:px-7 lg:py-4">
                  {peca.foto ? (
                    <button
                      type="button"
                      onClick={ampliar}
                      aria-label={`Ver a foto de ${peca.nome} ampliada`}
                      className="relative size-11 flex-none overflow-hidden rounded-xl bg-cimento-2 ring-1 ring-giz/20 transition-transform active:scale-95 lg:size-14"
                    >
                      <img
                        src={`/img/${peca.foto}.webp`}
                        alt=""
                        width={56}
                        height={56}
                        decoding="async"
                        className="size-full object-cover"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute right-0.5 bottom-0.5 grid size-[1.125rem] place-items-center rounded-full bg-carvao/85 text-giz"
                      >
                        <IconeAmpliar tamanho={11} />
                      </span>
                    </button>
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate font-bold leading-tight lg:titulo lg:text-[clamp(1.3rem,2.8vw,1.8rem)]"
                      aria-live="polite"
                    >
                      {peca.nome}
                    </p>
                    <p className="truncate text-xs text-giz/70 lg:mt-1 lg:text-sm">
                      {peca.lancamento ? <span className="font-bold text-amarelo">Lançamento · </span> : null}
                      {nomeTipo} · {peca.formato} cm · {acab.nome}
                      {uso ? ` · ${uso}` : ""}
                    </p>
                  </div>
                  {situacao === null ? null : (
                    <span
                      className={cn(
                        "flex-none rounded-full px-2.5 py-1 text-[0.6875rem] font-bold whitespace-nowrap",
                        situacao ? "bg-zap text-carvao" : "bg-amarelo text-carvao",
                      )}
                    >
                      {situacao ? "Em estoque" : "Para pedido"}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-2 px-4 pb-3 sm:flex-row sm:items-center sm:px-7">
                  <fieldset
                    aria-label="Ver a peça de outro ângulo"
                    className="m-0 flex min-w-0 gap-1 border-0 rounded-full bg-giz/8 p-1 ring-1 ring-giz/10 sm:inline-flex"
                  >
                    {ANGULOS.map(({ id: a, nome, Icone }) => (
                      <button
                        key={a}
                        type="button"
                        aria-pressed={angulo === a}
                        onClick={() => {
                          setAngulo(a);
                          rastrear("piso_angulo", { angulo: a });
                        }}
                        className="flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-2 text-xs font-semibold whitespace-nowrap text-giz/70 transition-colors hover:text-giz aria-pressed:bg-giz aria-pressed:text-carvao sm:flex-none sm:px-3.5"
                      >
                        <Icone tamanho={15} />
                        {nome}
                      </button>
                    ))}
                  </fieldset>
                  {/* girar: arrasta a bolinha para a direita e a peça gira junto (ou arrasta a própria peça) */}
                  <label className="girar-peca">
                    <span className="girar-rotulo" aria-hidden="true">
                      <IconeGirar tamanho={15} />
                      Girar
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={359}
                      step={1}
                      ref={controleRef}
                      defaultValue={0}
                      onChange={(e) => mostrarGiro(Number(e.currentTarget.value))}
                      onPointerUp={girarFim}
                      onTouchEnd={girarFim}
                      onKeyUp={girarFim}
                      onBlur={girarFim}
                      aria-label="Girar a peça"
                      aria-valuetext={`${Math.round(voltas)} graus`}
                      style={{ "--p": `${(voltas / 359) * 100}%` } as React.CSSProperties}
                    />
                  </label>
                </div>
              </div>
              {/* os tamanhos desta mesma peça: embaixo da imagem, nunca por cima */}
              <div className="flex flex-wrap items-center gap-1.5 bg-grafite px-4 py-3 sm:px-7">
                <span className="mr-1 text-[0.6875rem] font-bold tracking-[0.1em] text-giz/60 uppercase">
                  {tamanhosDaPeca(peca).length > 1 ? "Também em" : "Tamanho"}
                </span>
                {tamanhosDaPeca(peca).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={t.id === peca.id}
                    onClick={() => {
                      setTamanho(t.formato);
                      setBusca("");
                      setFiltro(null);
                      setEscolhido(t.id);
                    }}
                    className="min-h-9 rounded-full bg-giz/10 px-3 text-xs font-semibold text-giz tabular-nums ring-1 ring-giz/15 transition-colors hover:bg-giz/20 aria-pressed:bg-amarelo aria-pressed:text-carvao aria-pressed:ring-amarelo"
                  >
                    {t.formato} cm
                  </button>
                ))}
              </div>
            </div>

            <div className="flex min-w-0 flex-col">
              {/* a barra de filtros (no lugar dela, sem grudar no topo) */}
              <div className="border-b border-carvao/8 bg-giz px-4 pt-4 pb-3 sm:px-7 sm:pt-6">
                <fieldset className="min-w-0">
                  <legend className="sr-only">Tipo</legend>
                  <div className="grid grid-cols-3 gap-1 rounded-full bg-cimento p-1">
                    {TIPOS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        title={t.dica}
                        aria-pressed={!buscando && tipo === t.id}
                        onClick={() => trocarTipo(t.id)}
                        className="min-h-9 min-w-0 truncate rounded-full px-1 text-xs font-bold text-mudo transition-colors hover:text-texto aria-pressed:bg-carvao aria-pressed:text-giz sm:text-[0.8125rem]"
                      >
                        {t.nome}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="mt-2.5 flex gap-2">
                  <div className="relative min-w-0 flex-1">
                    <label htmlFor={`${id}-busca`} className="sr-only">
                      Buscar peça por nome ou código
                    </label>
                    <IconeLupa
                      tamanho={16}
                      className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-mudo"
                    />
                    <input
                      id={`${id}-busca`}
                      type="search"
                      value={busca}
                      onChange={(e) => setBusca(e.target.value)}
                      placeholder="Nome ou código"
                      autoComplete="off"
                      className="campo min-h-10 rounded-full py-1 pr-9 pl-9 text-base sm:text-sm"
                    />
                    {busca ? (
                      <button
                        type="button"
                        onClick={() => setBusca("")}
                        aria-label="Limpar busca"
                        className="absolute top-1/2 right-1 grid size-8 -translate-y-1/2 place-items-center rounded-full text-mudo hover:bg-cimento"
                      >
                        <IconeFechar tamanho={14} />
                      </button>
                    ) : null}
                  </div>
                  {estoque ? (
                    <button
                      type="button"
                      role="switch"
                      aria-checked={soEstoque}
                      onClick={() => {
                        setSoEstoque((v) => !v);
                        setEscolhido(null);
                      }}
                      className="inline-flex min-h-10 flex-none items-center gap-2 rounded-full px-3 text-[0.8125rem] font-semibold whitespace-nowrap ring-1 ring-carvao/12 transition-colors hover:ring-carvao/40 aria-checked:bg-zap-escuro aria-checked:text-giz aria-checked:ring-zap-escuro"
                    >
                      <span
                        aria-hidden="true"
                        className={cn("size-2 rounded-full", soEstoque ? "bg-giz" : "bg-zap-escuro")}
                      />
                      Só em estoque
                    </button>
                  ) : null}
                </div>

                {buscando || misturado ? null : (
                  <Linha rotulo="Tamanho">
                    {tamanhos.map((f) => (
                      <button
                        key={f}
                        type="button"
                        aria-pressed={tamanho === f}
                        onClick={() => trocarTamanho(f)}
                        className={cn(chip, "px-2.5 tabular-nums")}
                      >
                        {f}
                      </button>
                    ))}
                  </Linha>
                )}

                {acabamentos.length > 1 || filtro ? (
                  <Linha rotulo="Acabamento">
                    <button
                      type="button"
                      aria-pressed={filtro === null}
                      onClick={() => trocarFiltro(null)}
                      className={chip}
                    >
                      Todos
                    </button>
                    {acabamentos.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        aria-pressed={filtro === a.id}
                        onClick={() => trocarFiltro(a.id)}
                        className={chip}
                      >
                        {a.nome}
                      </button>
                    ))}
                  </Linha>
                ) : null}

                <p
                  className="mt-3 flex items-center justify-between gap-3 text-xs text-mudo"
                  aria-live="polite"
                >
                  <span>
                    <strong className="text-texto">{lista.length}</strong>{" "}
                    {lista.length === 1 ? "peça" : "peças"}
                    {buscando
                      ? ` com “${busca.trim()}” em todos os tipos`
                      : misturado
                        ? " em estoque, de todos os tamanhos"
                        : tamanho
                          ? ` em ${tamanho} cm`
                          : ""}
                    {filtro ? ` · ${nomeAcabamento(filtro).toLowerCase()}` : ""}
                    {lista.some((p) => p.lancamento) ? (
                      <span className="text-mudo">
                        {" · "}
                        <span className="rounded-full bg-amarelo px-1.5 py-0.5 text-[0.6875rem] font-bold text-carvao">
                          Lançamentos
                        </span>{" "}
                        primeiro
                      </span>
                    ) : null}
                  </span>
                  {temFiltro ? (
                    <button
                      type="button"
                      onClick={limpar}
                      className="flex-none font-semibold text-texto underline underline-offset-2"
                    >
                      Limpar filtros
                    </button>
                  ) : null}
                </p>
              </div>

              <div ref={gradeRef} className="px-4 py-4 sm:px-7">
                {lista.length ? (
                  <p className="mb-2.5 flex items-center gap-1.5 text-[0.8125rem] font-semibold text-texto">
                    <IconeCubo tamanho={15} />
                    Toque numa peça para ver em 3D
                  </p>
                ) : null}
                {lista.length ? (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
                    {visiveis.map((p, i) => (
                      <Fragment key={p.id}>
                        {faixa(i)}
                        <Cartao
                          p={p}
                          ativo={p.id === peca.id}
                          emEstoque={temEstoque(p)}
                          onClick={() => escolher(p)}
                        />
                      </Fragment>
                    ))}
                  </div>
                ) : (
                  <p className="py-6 text-center text-sm text-mudo">
                    {soEstoque
                      ? "Nada deste filtro em estoque agora. Tire o filtro ou peça pelo WhatsApp."
                      : buscando
                        ? "Nenhuma peça com esse nome ou código."
                        : "Nenhuma peça com esse acabamento neste tamanho."}
                  </p>
                )}
                {lista.length > visiveis.length ? (
                  <div className="mt-4 text-center">
                    <button
                      type="button"
                      onClick={() => setMais((m) => ({ chave, n: m.chave === chave ? m.n + 1 : 1 }))}
                      className="botao botao-linha botao-sm"
                    >
                      Ver mais {Math.min(LOTE, lista.length - visiveis.length)} de{" "}
                      {lista.length - visiveis.length}
                    </button>
                  </div>
                ) : null}
              </div>

              {/* onde vai usar e a metragem: compacto, só o que muda o orçamento */}
              <div className="border-t border-carvao/8 px-4 py-4 sm:px-7">
                <Linha rotulo="Onde vai">
                  {LOCAIS.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      aria-pressed={local === l.id}
                      onClick={() => setLocal(l.id)}
                      className={chip}
                    >
                      {l.nome}
                    </button>
                  ))}
                </Linha>
                <p
                  className={cn("mt-2.5 text-sm", ruim ? "font-semibold text-alerta" : "text-mudo")}
                  aria-live="polite"
                >
                  {ruim
                    ? `${acab.nome} escorrega molhado. Para ${lugar.nome.toLowerCase()} prefira acetinado ou granilhado.`
                    : acab.dica}
                </p>
                <div className="mt-3 grid items-center gap-3 sm:grid-cols-[9rem_1fr]">
                  <label htmlFor={`${id}-area`} className="sr-only">
                    Área em metros quadrados
                  </label>
                  <div className="relative">
                    <input
                      id={`${id}-area`}
                      inputMode="decimal"
                      value={area}
                      onChange={(e) => setArea(e.target.value.replace(/[^\d,.]/g, ""))}
                      placeholder="Área"
                      className="campo pr-12"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-sm font-semibold text-mudo">
                      m²
                    </span>
                  </div>
                  <p className="text-sm text-mudo" aria-live="polite">
                    {temArea ? (
                      <>
                        Leve <strong className="text-texto">{numero(comSobra)} m²</strong>, cerca de{" "}
                        <strong className="text-texto">{nPecas} peças</strong> ({SOBRA * 100}% de sobra para
                        recortes).
                      </>
                    ) : (
                      "Comprimento × largura do cômodo."
                    )}
                  </p>
                </div>
              </div>

              <div className="grid gap-2.5 px-4 pb-4 sm:grid-cols-[1.4fr_1fr] sm:px-7 sm:pb-7">
                <button type="button" onClick={pedir} className="botao botao-zap">
                  <IconeWhatsApp tamanho={20} />
                  Orçar esta peça
                </button>
                <button
                  type="button"
                  onClick={() => abrirWhatsApp(MENSAGEM.pisoFoto, "pisos_foto")}
                  className="botao botao-linha"
                >
                  Mandar foto do cômodo
                </button>
              </div>
            </div>
          </div>

          <p className="revela mt-5 text-center text-sm text-mudo">
            Linha completa das fábricas, na loja ou por pedido · A gente confere a metragem · Argamassa,
            rejunte e niveladores na mesma nota.
          </p>
        </div>
      </div>
      <FotoAmpliada peca={peca} aberta={ampliada} onFechar={() => setAmpliada(false)} />
      <Voltar
        alvo={vitrineRef}
        area={gradeRef}
        destaque={peca.id}
        rotulo={`Voltar ao início do catálogo de pisos (peça escolhida: ${peca.nome})`}
      >
        {peca.foto ? (
          <img src={`/img/${peca.foto}.webp`} alt="" width={32} height={32} className="voltar-amostra" />
        ) : (
          <span className="voltar-amostra" style={{ background: peca.base }} />
        )}
      </Voltar>
    </section>
  );
}
