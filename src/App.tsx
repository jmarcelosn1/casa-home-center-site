import { useCallback, useState } from "react";
import { Banner } from "./components/Banner";
import { Cabecalho } from "./components/Cabecalho";
import { Cores } from "./components/Cores";
import { Historia } from "./components/Historia";
import { Inicio } from "./components/Inicio";
import { Instagram } from "./components/Instagram";
import { Lojas } from "./components/Lojas";
import { Orcamento } from "./components/Orcamento";
import { Pisos } from "./components/Pisos";
import { Rodape } from "./components/Rodape";
import IntroLema from "./components/ui/woodpeck-hero-landing-animation";
import type { CategoriaId } from "./data/categorias";
import { useAdiantarFotos } from "./lib/adiantar";
import { rastrear } from "./lib/rastreio";
import { irPara, useRevelar } from "./lib/revelar";

export function App() {
  // a busca do início: o texto digitado e a categoria aberta
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CategoriaId | null>(null);
  useRevelar();
  useAdiantarFotos();

  /** Abre uma categoria na busca do início (usado pelo rodapé) e sobe até ela. */
  const mostrar = useCallback((id: CategoriaId, origem: string) => {
    rastrear("ver_categoria", { categoria: id, origem });
    setQ("");
    setCat(id);
    requestAnimationFrame(() => irPara("resultados"));
  }, []);

  return (
    <>
      <IntroLema />
      <a href="#fabrica-de-cores" className="pular">
        Pular para o conteúdo
      </a>
      <Cabecalho />
      <main>
        <Inicio q={q} setQ={setQ} cat={cat} setCat={setCat} />
        <Banner />
        <Cores />
        <Pisos />
        <Historia />
        <Lojas />
        <Orcamento />
        <Instagram />
      </main>
      <Rodape mostrar={mostrar} />
    </>
  );
}
