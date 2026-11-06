import { useMemo } from "react";
import { CATEGORIA, type CategoriaId } from "@/data/categorias";
import { busca } from "@/lib/busca";
import { abrirWhatsApp, MENSAGEM } from "@/lib/contato";
import { rastrear } from "@/lib/rastreio";
import { irPara } from "@/lib/revelar";
import { Explorar } from "./Explorar";
import { IconeWhatsApp } from "./Icones";
import HalftoneFlowHero from "./ui/halftone-flow-hero";

// Exemplos que a barra digita sozinha: o que as pessoas procuram numa obra.
const EXEMPLOS = ["porcelanato", "tinta para parede", "torneira gourmet", "fios e cabos", "carrinho de mão"];

type Props = {
  q: string;
  setQ: (q: string) => void;
  cat: CategoriaId | null;
  setCat: (c: CategoriaId | null) => void;
};

export function Inicio({ q, setQ, cat, setCat }: Props) {
  // com uma categoria aberta, a barra digita o que tem dentro dela
  const exemplos = useMemo(
    () => (cat ? CATEGORIA[cat].subs.map((s) => s.nome.toLowerCase()) : EXEMPLOS),
    [cat],
  );
  return (
    <HalftoneFlowHero
      id="inicio"
      className="[--hfh-page:var(--color-cimento)]"
      badge="Miranda do Norte · Itapecuru-Mirim"
      title={"Tudo para construir, reformar e *transformar* sua casa!"}
      description="Qualidade, variedade e economia em um só lugar."
      prompts={exemplos}
      value={q}
      onValueChange={setQ}
      placeholderLabel={cat ? `Em ${CATEGORIA[cat].curto}:` : "Procure:"}
      searchLabel="Buscar"
      inputLabel={cat ? `Buscar em ${CATEGORIA[cat].nome}` : "O que você procura para sua obra?"}
      videoSrc="/video/loja-960.mp4"
      poster="/video/loja-poster.webp"
      videoColors="original"
      dotSize={6}
      onSubmit={(texto) => {
        const achou = busca(texto, cat);
        rastrear("busca", { termo: texto, resultados: achou.length });
        if (!q.trim()) setQ(texto);
        if (achou.length) requestAnimationFrame(() => irPara("resultados"));
        else abrirWhatsApp(MENSAGEM.busca(texto), "busca_sem_resultado");
      }}
      belowSearch={
        <Explorar
          q={q}
          cat={cat}
          setCat={(c) => {
            setCat(c);
            if (c) rastrear("ver_categoria", { categoria: c, origem: "busca" });
          }}
          limpar={() => {
            setCat(null);
            setQ("");
          }}
        />
      }
      actions={
        <>
          <button
            type="button"
            className="botao botao-amarelo"
            onClick={() => abrirWhatsApp(MENSAGEM.vendedor, "inicio")}
          >
            <IconeWhatsApp tamanho={20} />
            Fale com um vendedor
          </button>
          <button type="button" className="botao botao-vazado" onClick={() => irPara("lojas")}>
            Conheça nossas lojas
          </button>
        </>
      }
    />
  );
}
