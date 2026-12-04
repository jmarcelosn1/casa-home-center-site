import { useCallback, useMemo, useState } from "react";
import { CATEGORIA, type CategoriaId } from "@/data/categorias";
import { busca, buscaAtalhos, buscaCores, buscaPisos } from "@/lib/busca";
import { carregarCores } from "@/lib/catalogo";
import { abrirWhatsApp, MENSAGEM } from "@/lib/contato";
import { carregarEstoque } from "@/lib/estoque";
import { rastrear } from "@/lib/rastreio";
import { irPara } from "@/lib/revelar";
import { BotaoVoz } from "./BotaoVoz";
import { Explorar } from "./Explorar";
import HalftoneFlowHero from "./ui/halftone-flow-hero";

// Exemplos que a barra digita sozinha: o que as pessoas procuram numa obra.
const EXEMPLOS = ["porcelanato", "tinta para parede", "torneira gourmet", "fios e cabos", "chuveiro"];

type Props = {
  q: string;
  setQ: (q: string) => void;
  cat: CategoriaId | null;
  setCat: (c: CategoriaId | null) => void;
};

export function Inicio({ q, setQ, cat, setCat }: Props) {
  const [ouvindo, setOuvindo] = useState(false);
  // com uma categoria aberta, a barra digita o que tem dentro dela
  const exemplos = useMemo(
    () => (cat ? CATEGORIA[cat].subs.map((s) => s.nome.toLowerCase()) : EXEMPLOS),
    [cat],
  );

  /** Procura nos produtos, nos pisos e nas cores; sem nada, pergunta no WhatsApp. */
  const buscar = useCallback(
    async (texto: string) => {
      setQ(texto);
      const catalogo = await carregarCores().catch(() => null);
      const total =
        busca(texto, cat).length +
        (!cat || cat === "porcelanatos" ? buscaPisos(texto, await carregarEstoque()).total : 0) +
        (!cat ? buscaAtalhos(texto).length : 0) +
        (!cat || cat === "tintas" ? buscaCores(texto, catalogo).total : 0);
      rastrear("busca", { termo: texto, resultados: total });
      if (total) requestAnimationFrame(() => irPara("resultados"));
      else abrirWhatsApp(MENSAGEM.busca(texto), "busca_sem_resultado");
    },
    [cat, setQ],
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
      placeholderLabel={ouvindo ? "Ouvindo…" : cat ? `Em ${CATEGORIA[cat].curto}:` : "Procure:"}
      searchLabel="Buscar"
      inputLabel={cat ? `Buscar em ${CATEGORIA[cat].nome}` : "O que você procura para sua obra?"}
      // os vídeos originais da loja (fachada e passeio por dentro): 1280×720 no computador e, no
      // celular, o recorte em pé do meio do vídeo em resolução cheia (é só essa faixa que aparece)
      videoSrc="/video/loja-1280.mp4"
      videoSrcMobile="/video/loja-movel.mp4"
      poster="/video/loja-poster-1280.webp"
      videoColors="original"
      dotSize={6}
      onSubmit={buscar}
      searchAddon={<BotaoVoz onParcial={setQ} onFinal={buscar} onOuvindo={setOuvindo} />}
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
        <button type="button" className="botao botao-amarelo" onClick={() => irPara("lojas")}>
          Conheça nossas lojas
        </button>
      }
    />
  );
}
