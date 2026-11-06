import { useEffect, useState } from "react";
import { abrirWhatsApp } from "@/lib/contato";
import { cn } from "@/lib/utils";
import { IconeWhatsApp } from "./Icones";

/*
  Botão de WhatsApp que acompanha a rolagem. A mensagem muda com o que a pessoa está vendo:
  com uma categoria filtrada no catálogo, ele já pergunta daquela categoria.
  Fica escondido no início e no formulário de orçamento.
*/
export function ZapFlutuante({ mensagem, rotulo }: { mensagem: string; rotulo: string }) {
  const [visivel, setVisivel] = useState(false);

  // some no início (que já tem o botão grande) e no formulário (para não cobrir os campos no celular)
  useEffect(() => {
    const alvos = ["inicio", "contato"]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    const naTela = new Set<Element>();
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) naTela.add(e.target);
          else naTela.delete(e.target);
        }
        setVisivel(naTela.size === 0);
      },
      { threshold: 0.15 },
    );
    for (const el of alvos) io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <button
      type="button"
      onClick={() => abrirWhatsApp(mensagem, "flutuante")}
      aria-label={`${rotulo} pelo WhatsApp`}
      className={cn(
        "botao botao-zap fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 h-14 pr-5 pl-4 normal-case tracking-normal transition-[transform,opacity,filter] duration-300 ease-(--ease-saida) sm:right-6 sm:bottom-6",
        visivel ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
      )}
    >
      <IconeWhatsApp tamanho={26} />
      <span className="max-w-[12rem] truncate text-[0.9375rem]">{rotulo}</span>
    </button>
  );
}
