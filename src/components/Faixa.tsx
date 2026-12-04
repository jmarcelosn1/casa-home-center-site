import { type HTMLAttributes, useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { IconeSeta } from "./Icones";

/*
  Faixa que rola para o lado (famílias de cor, tons do piso) com uma seta em cada ponta. A seta só
  aparece quando ainda há chips escondidos daquele lado, sobre um degradê na cor do fundo para os
  chips sumirem por baixo dela. Arrastar com o dedo e a roda do mouse continuam funcionando.
*/
type Props = HTMLAttributes<HTMLDivElement> & {
  /** Cor do fundo atrás da faixa, para o degradê das pontas. */
  fundo: string;
};

export function Faixa({ fundo, className, children, ...resto }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [lados, setLados] = useState({ esq: false, dir: false });

  const medir = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const esq = el.scrollLeft > 4;
    const dir = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setLados((l) => (l.esq === esq && l.dir === dir ? l : { esq, dir }));
  }, []);

  // os chips mudam (outro estilo de piso, outra marca): mede de novo depois de cada render
  useEffect(() => medir());

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    el.addEventListener("scroll", medir, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", medir);
    };
  }, [medir]);

  const rolar = (sentido: 1 | -1) => {
    const el = ref.current;
    el?.scrollBy({ left: sentido * el.clientWidth * 0.7, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div ref={ref} {...resto} className={cn("rolagem-x", className)}>
        {children}
      </div>
      {([-1, 1] as const).map((s) => {
        const ativo = s < 0 ? lados.esq : lados.dir;
        return (
          <button
            key={s}
            type="button"
            onClick={() => rolar(s)}
            aria-label={s < 0 ? "Ver os anteriores" : "Ver os próximos"}
            tabIndex={ativo ? 0 : -1}
            aria-hidden={!ativo}
            className={cn(
              "absolute inset-y-0 z-10 flex w-14 items-center transition-opacity duration-200",
              s < 0 ? "left-0 justify-start" : "right-0 justify-end",
              ativo ? "opacity-100" : "pointer-events-none opacity-0",
            )}
            style={{
              background: `linear-gradient(to ${s < 0 ? "right" : "left"}, ${fundo} 40%, transparent)`,
            }}
          >
            <span className="grid size-8 place-items-center rounded-full bg-giz text-carvao shadow-[0_4px_14px_-4px_rgb(0_0_0/0.5)] ring-1 ring-carvao/10 transition-transform hover:scale-110 active:scale-95">
              <IconeSeta tamanho={14} className={s < 0 ? "rotate-180" : undefined} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
