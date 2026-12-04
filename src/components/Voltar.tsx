import { type ReactNode, type RefObject, useEffect, useRef, useState } from "react";

/*
  O botão flutuante "Voltar ao início" dos catálogos (tintas e pisos). A parede pintada e a peça em 3D
  não ficam mais grudadas no topo da tela; quando a pessoa desce pela lista e elas saem de vista, este
  botão aparece embaixo, com a cor ou a peça escolhida, e leva de volta para cima.
  - Aparece só com o catálogo (`area`) na tela e a vitrine (`alvo`) fora dela.
  - Quando a escolha muda (`destaque`) com a vitrine fora de vista, ele pulsa: avisa que lá em cima
    mudou.
*/
export function Voltar({
  alvo,
  area,
  destaque,
  rotulo,
  children,
}: {
  alvo: RefObject<HTMLElement | null>;
  area: RefObject<HTMLElement | null>;
  /** Muda quando a pessoa escolhe outra cor ou peça (faz o botão pulsar). */
  destaque: string;
  /** Nome acessível do botão. */
  rotulo: string;
  /** A amostra da cor ou a miniatura da peça. */
  children: ReactNode;
}) {
  const [alvoVisivel, setAlvoVisivel] = useState(true);
  const [areaVisivel, setAreaVisivel] = useState(false);
  const [pulso, setPulso] = useState(false);
  const anterior = useRef(destaque);

  useEffect(() => {
    const a = alvo.current;
    const b = area.current;
    if (!a || !b || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.target === a) setAlvoVisivel(e.isIntersecting);
        if (e.target === b) setAreaVisivel(e.isIntersecting);
      }
    });
    io.observe(a);
    io.observe(b);
    return () => io.disconnect();
  }, [alvo, area]);

  const aparece = areaVisivel && !alvoVisivel;

  useEffect(() => {
    if (anterior.current === destaque) return;
    anterior.current = destaque;
    if (!aparece) return;
    setPulso(true);
    const t = window.setTimeout(() => setPulso(false), 700);
    return () => window.clearTimeout(t);
  }, [destaque, aparece]);

  return (
    <button
      type="button"
      aria-label={rotulo}
      tabIndex={aparece ? 0 : -1}
      aria-hidden={!aparece}
      onClick={() => alvo.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
      className={`voltar-catalogo${aparece ? " voltar-aparece" : ""}${pulso ? " voltar-pulso" : ""}`}
    >
      {children}
      <span>Voltar ao início</span>
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
      </svg>
    </button>
  );
}
