import { type ReactElement, useEffect, useRef, useState } from "react";
import { BALDE, type Desenho, PALETA, PINGOS, PINTOR, RESPINGO } from "./sprites";

/*
  A parede do provador de cores (Cores.tsx): uma parede lisa que ocupa quase todo o quadro, rodapé
  branco, uma faixa de chão neutra e dois enfeites pequenos nas beiradas. O centro da parede mostra a
  cor exata do catálogo, sem nenhum véu por cima.

  A cada troca de cor, o pintor da loja (pixel art, src/components/sprites.ts) passa andando pelo chão,
  alternando o lado (numa troca vai para a esquerda, na seguinte volta para a direita), joga o baldinho
  com a tinta nova na parede e segue andando: o balde bate, a tinta espirra e escorre
  de cima para baixo em pingos de pixel até cobrir a parede (≈1 s). Se a pessoa toca outra cor no meio,
  a nova só escorre, rápida (0,3 s). Na primeira vez que a parede aparece na tela ela está no fundo de
  massa corrida e o pintor pinta a primeira cor. Tudo anda aos saltos (steps), como num jogo antigo, e
  só transform e opacity animam (fim do src/index.css), para rodar liso no celular. Na primeira pintura
  (e no servidor) não há animação; com "reduzir movimento" a cor troca na hora e não há pintor.

  Medidas: o quadro e a parede são "containers" de tamanho, então cqw/cqh medem o quadro (pintor, balde,
  respingo) ou a parede (a tinta escorrendo). O pixel do pintor vale 40cqh / 24 do quadro.
*/

type Modo = "balde" | "expresso";
/** Uma troca de cor: a tinta escorrendo (e, no modo balde, o respingo). */
type Troca = { id: number; hex: string; modo: Modo };
/** Para onde o pintor anda: ele alterna a cada troca (vai para a esquerda, depois volta para a direita). */
type Lado = "esquerda" | "direita";
/** Um pintor em cena: anda, joga o balde e sai; vive mais que a troca, para não sumir no meio do passo. */
type Ator = { id: number; hex: string; lado: Lado };

/** A cor da parede antes do pintor chegar (massa corrida). */
const PRIMER = "#ece9e3";
/** Quando cada parte termina (ms), casado com os @keyframes; o temporizador de segurança espera a folga. */
const TEMPO = { balde: 900, expresso: 300, ator: 1000, folga: 150 };
/** Quantas trocas e quantos pintores podem estar em cena ao mesmo tempo. */
const MAX_TROCAS = 3;
const MAX_ATORES = 2;

/** Mistura a cor com branco (0 a 1), para o brilho da tinta. */
function clarear(hex: string, quanto: number) {
  return misturar(hex, 255, quanto);
}

/** Mistura a cor com preto (0 a 1), para a sombra da tinta. */
function escurecer(hex: string, quanto: number) {
  return misturar(hex, 0, quanto);
}

function misturar(hex: string, alvo: number, quanto: number) {
  const n = Number.parseInt(hex.slice(1, 7), 16);
  if (Number.isNaN(n) || quanto <= 0) return hex;
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (alvo - v) * quanto));
  return `rgb(${r} ${g} ${b})`;
}

/** A paleta dos desenhos com a tinta do momento no lugar de T (cor), t (sombra) e L (brilho). */
function comTinta(hex: string): Record<string, string> {
  return { ...PALETA, T: hex, t: escurecer(hex, 0.2), L: clarear(hex, 0.4) };
}

/** Um desenho vira retângulos de SVG: cada sequência de pixels da mesma cor numa linha é um só. */
function pixels(desenho: Desenho, cores: Record<string, string>, dx = 0): ReactElement[] {
  const rects: ReactElement[] = [];
  for (let y = 0; y < desenho.length; y++) {
    const linha = desenho[y];
    let x = 0;
    while (x < linha.length) {
      const c = linha[x];
      let fim = x + 1;
      while (fim < linha.length && linha[fim] === c) fim++;
      const cor = cores[c];
      if (cor) {
        rects.push(<rect key={`${dx + x}-${y}`} x={dx + x} y={y} width={fim - x} height={1} fill={cor} />);
      }
      x = fim;
    }
  }
  return rects;
}

function reduzMovimento() {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function Parede({
  hex,
  rotulo,
  baixa = false,
}: {
  hex: string;
  rotulo: string;
  /** Parede mais baixa (quando fica presa no topo da tela, para sobrar lugar para a lista de cores). */
  baixa?: boolean;
}) {
  const [base, setBase] = useState(hex);
  const [trocas, setTrocas] = useState<Troca[]>([]);
  const [atores, setAtores] = useState<Ator[]>([]);
  const trocasRef = useRef<Troca[]>([]);
  const atoresRef = useRef<Ator[]>([]);
  const anterior = useRef(hex);
  const sequencia = useRef(0);
  const proximoLado = useRef<Lado>("esquerda");
  const temporizadores = useRef(new Map<string, number>());
  const quadro = useRef<HTMLDivElement>(null);
  /** A primeira pintura: ainda não decidida, esperando a parede aparecer, tocando ou já feita. */
  const estreia = useRef<"indecisa" | "esperando" | "tocando" | "feita">("indecisa");

  const definirTrocas = (proximas: Troca[]) => {
    trocasRef.current = proximas;
    setTrocas(proximas);
  };
  const definirAtores = (proximos: Ator[]) => {
    atoresRef.current = proximos;
    setAtores(proximos);
  };
  const desarmar = (chave: string) => {
    window.clearTimeout(temporizadores.current.get(chave));
    temporizadores.current.delete(chave);
  };

  /** A tinta cobriu a parede: a cor vira a base e as trocas (essa e as mais velhas) saem. */
  const concluir = (id: number) => {
    const troca = trocasRef.current.find((t) => t.id === id);
    if (!troca) return; // já foi coberta por uma troca mais nova
    for (const t of trocasRef.current) if (t.id <= id) desarmar(`t${t.id}`);
    if (estreia.current === "tocando") estreia.current = "feita";
    setBase(troca.hex);
    definirTrocas(trocasRef.current.filter((t) => t.id > id));
  };

  /** O pintor saiu do quadro. */
  const sair = (id: number) => {
    desarmar(`a${id}`);
    definirAtores(atoresRef.current.filter((a) => a.id !== id));
  };

  const iniciar = (cor: string, modo: Modo) => {
    const id = ++sequencia.current;
    definirTrocas([...trocasRef.current, { id, hex: cor, modo }]);
    temporizadores.current.set(
      `t${id}`,
      window.setTimeout(() => concluir(id), TEMPO[modo] + TEMPO.folga),
    );
    if (modo !== "balde") return;
    // pintores demais ao mesmo tempo: o mais velho sai de cena
    if (atoresRef.current.length >= MAX_ATORES) sair(atoresRef.current[0].id);
    // o pintor alterna: numa troca atravessa para a esquerda, na seguinte volta para a direita
    const lado = proximoLado.current;
    proximoLado.current = lado === "esquerda" ? "direita" : "esquerda";
    definirAtores([...atoresRef.current, { id, hex: cor, lado }]);
    temporizadores.current.set(
      `a${id}`,
      window.setTimeout(() => sair(id), TEMPO.ator + TEMPO.folga),
    );
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: só a troca de cor dispara a animação
  useEffect(() => {
    if (hex === anterior.current) return;
    anterior.current = hex;
    // a parede ainda está fora da tela, no fundo de massa: o pintor vai pintar a cor mais nova
    if (estreia.current === "esperando") return;
    if (reduzMovimento()) {
      for (const t of temporizadores.current.values()) window.clearTimeout(t);
      temporizadores.current.clear();
      setBase(hex);
      definirTrocas([]);
      definirAtores([]);
      return;
    }
    // trocas demais ao mesmo tempo: a mais velha assume a base de uma vez
    if (trocasRef.current.length >= MAX_TROCAS) concluir(trocasRef.current[0].id);
    // com tinta ainda escorrendo, a cor nova só escorre por cima, rápida
    iniciar(hex, trocasRef.current.length > 0 ? "expresso" : "balde");
  }, [hex]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: roda uma vez, na montagem
  useEffect(() => {
    const pendentes = temporizadores.current;
    const el = quadro.current;
    let observador: IntersectionObserver | undefined;
    // sem observador ou com "reduzir movimento" não há estreia: a parede já nasce na cor
    if (el && typeof IntersectionObserver === "function" && !reduzMovimento()) {
      let primeira = true;
      observador = new IntersectionObserver(
        ([entrada]) => {
          if (primeira) {
            primeira = false;
            // só vale a pena esperar o pintor se a parede ainda está fora da tela (sem piscar a cor)
            if (entrada.isIntersecting) {
              observador?.disconnect();
              return;
            }
            estreia.current = "esperando";
            setBase(PRIMER);
            return;
          }
          if (entrada.intersectionRatio < 0.5) return;
          observador?.disconnect();
          estreia.current = "tocando";
          iniciar(anterior.current, "balde");
        },
        { threshold: 0.5 },
      );
      observador.observe(el);
    }
    return () => {
      observador?.disconnect();
      for (const t of pendentes.values()) window.clearTimeout(t);
      pendentes.clear();
    };
  }, []);

  return (
    <div
      ref={quadro}
      role="img"
      aria-label={rotulo}
      className={`relative flex w-full flex-col overflow-hidden bg-[#c9c1b4] ${baixa ? "aspect-[16/8] sm:aspect-[16/7]" : "aspect-[4/3] sm:aspect-[16/10]"}`}
      style={{ containerType: "size" }}
    >
      {/* a parede: a cor de base, a tinta escorrendo e a luz por cima */}
      <div
        className="relative min-h-0 flex-1 overflow-hidden"
        style={{ background: base, containerType: "size" }}
      >
        {trocas.map((troca) => (
          <Escorrida key={troca.id} hex={troca.hex} modo={troca.modo} onFim={() => concluir(troca.id)} />
        ))}
        {/* luz vindo da esquerda e sombra nos cantos; o centro fica limpo, na cor exata */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              "radial-gradient(60% 50% at 12% 0%, rgb(255 255 255 / 0.16), transparent 70%), linear-gradient(to right, rgb(0 0 0 / 0.16), transparent 22%, transparent 78%, rgb(0 0 0 / 0.14)), linear-gradient(to top, rgb(0 0 0 / 0.12), transparent 16%)",
          }}
        />
      </div>
      {/* rodapé branco */}
      <div
        aria-hidden="true"
        className="h-2 flex-none bg-[linear-gradient(to_bottom,#fbfaf7,#e9e5dd)] sm:h-2.5"
      />
      {/* faixa do chão */}
      <div aria-hidden="true" className="h-[12%] flex-none bg-[linear-gradient(to_bottom,#d6cec1,#bfb5a6)]" />
      {/* o pintor anda pelo chão, na frente da parede e atrás da planta; o respingo fica por cima da tinta */}
      {atores.map((ator) => (
        <Cena key={ator.id} hex={ator.hex} lado={ator.lado} onFim={() => sair(ator.id)} />
      ))}
      {/* enfeites fixos nas beiradas (nunca cobrem o centro) */}
      <Planta />
      <Luminaria />
    </div>
  );
}

/** A tinta nova descendo pela parede, com a borda de baixo em pingos de pixel. */
function Escorrida({ hex, modo, onFim }: { hex: string; modo: Modo; onFim: () => void }) {
  return (
    <div
      className={`escorre absolute inset-x-0 top-0 h-full${modo === "expresso" ? " escorre-expressa" : ""}`}
      style={{ background: hex }}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) onFim();
      }}
    >
      {/* 80 colunas na largura da parede: o pixel dos pingos fica do tamanho do pixel do pintor */}
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${PINGOS[0].length} ${PINGOS.length}`}
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        className="absolute top-full left-0 block w-full"
        style={{ height: `${(100 / PINGOS[0].length) * PINGOS.length}cqw` }}
      >
        {pixels(PINGOS, comTinta(hex))}
      </svg>
    </div>
  );
}

/** O respingo no ponto onde o balde bate na parede (40cqw, 20cqh do quadro). */
function Respingo({ hex }: { hex: string }) {
  const [largura, altura] = [RESPINGO[0].length, RESPINGO.length];
  const pixel = 40 / 24; // cqh
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${largura} ${altura}`}
      shapeRendering="crispEdges"
      className="respingo pointer-events-none absolute"
      style={{
        left: `calc(40cqw - ${(largura * pixel) / 2}cqh)`,
        top: `${20 - (altura * pixel) / 2}cqh`,
        width: `${largura * pixel}cqh`,
        height: `${altura * pixel}cqh`,
      }}
    >
      {pixels(RESPINGO, comTinta(hex))}
    </svg>
  );
}

/**
  O pintor passando: a tira com os cinco quadros dele anda aos saltos dentro de uma janela do tamanho
  de um quadro (pintor-quadros), enquanto a janela atravessa o chão (pintor-passa). O balde sai das
  mãos dele no quadro do arremesso e voa até a parede (balde-x / balde-y / balde-gira), onde espirra.
  Quando ele volta para a direita, a cena inteira (pintor, balde e respingo) é espelhada.
*/
function Cena({ hex, lado, onFim }: { hex: string; lado: Lado; onFim: () => void }) {
  const cores = comTinta(hex);
  const [largura, altura] = [PINTOR[0][0].length, PINTOR[0].length];
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10"
      style={{ transform: lado === "direita" ? "scaleX(-1)" : "scaleX(1)" }}
    >
      <div
        aria-hidden="true"
        className="pintor-passa pointer-events-none absolute left-0"
        style={{ bottom: "3cqh", height: "40cqh", width: `${(40 * largura) / altura}cqh` }}
        onAnimationEnd={(e) => {
          if (e.target === e.currentTarget) onFim();
        }}
      >
        <div className="h-full w-full overflow-hidden">
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${largura * PINTOR.length} ${altura}`}
            preserveAspectRatio="none"
            shapeRendering="crispEdges"
            className="pintor-quadros block h-full"
            style={{ width: `${PINTOR.length * 100}%` }}
          >
            {PINTOR.flatMap((q, i) => pixels(q, cores, i * largura))}
          </svg>
        </div>
      </div>
      <Respingo hex={hex} />
      <div aria-hidden="true" className="balde-x pointer-events-none absolute top-0 left-0">
        <div className="balde-y">
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${BALDE[0].length} ${BALDE.length}`}
            shapeRendering="crispEdges"
            className="balde-gira block"
            style={{
              width: `${(40 / 24) * BALDE[0].length}cqh`,
              height: `${(40 / 24) * BALDE.length}cqh`,
            }}
          >
            {pixels(BALDE, cores)}
          </svg>
        </div>
      </div>
    </div>
  );
}

/** Um vasinho de planta no canto esquerdo, apoiado no chão. */
function Planta() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 60 90"
      className="pointer-events-none absolute bottom-[5%] left-[4%] z-10 h-[28%] w-auto"
    >
      <path d="M30 56C22 44 10 40 4 44c4 10 14 16 26 14z" fill="#7f9478" />
      <path d="M30 54c0-16-6-30-18-36 2 16 8 28 18 38z" fill="#8ea586" />
      <path d="M30 56c8-12 20-16 26-12-4 10-14 16-26 14z" fill="#6f8569" />
      <path d="M31 56c2-16 12-28 24-32-6 14-14 24-24 34z" fill="#8ea586" />
      <path d="M29 30v26" stroke="#5f7259" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 58h36l-3 28H15z" fill="#b48a68" />
      <path d="M10 56h40v6H10z" fill="#c69b79" />
      <path d="M15 86h30v4H15z" fill="#3a3a3a" opacity="0.12" />
    </svg>
  );
}

/** Uma luminária pendente fina no canto direito. */
function Luminaria() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 60 120"
      className="pointer-events-none absolute top-0 right-[10%] z-10 h-[30%] w-auto"
    >
      <path d="M30 0v70" stroke="#2f2f2f" strokeWidth="1.5" />
      <path d="M8 96C8 80 18 70 30 70s22 10 22 26z" fill="#2f2f2f" />
      <path d="M6 96h48v3H6z" fill="#1f1f1f" />
      <ellipse cx="30" cy="101" rx="7" ry="2.4" fill="#fff3c4" />
    </svg>
  );
}
