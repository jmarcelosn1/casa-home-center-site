import { useEffect } from "react";

/*
  Fotos carregadas com antecedência: o navegador só baixa uma foto "lazy" quando a pessoa já está
  perto dela, e no celular isso dá a impressão de site travado (os pisos aparecem em branco e só
  depois surgem). Aqui, depois que a página abriu e ficou parada um instante, as fotos que ainda
  faltam passam a carregar aos poucos (algumas por vez, nos momentos livres), de cima para baixo.
  Quem está com "economia de dados" ligada no celular fica com o jeito normal.
*/
export function useAdiantarFotos() {
  useEffect(() => {
    const conexao = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conexao?.saveData) return;
    let parado = false;
    const folga = (fn: () => void) =>
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(fn, { timeout: 1500 })
        : setTimeout(fn, 200);

    const proximas = () => {
      if (parado) return;
      const lista = [...document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')];
      if (!lista.length) {
        // a grade de pisos cresce ("ver mais") e troca de peças: confere de novo daqui a pouco
        window.setTimeout(() => folga(proximas), 4000);
        return;
      }
      for (const img of lista.slice(0, 6)) img.loading = "eager";
      window.setTimeout(() => folga(proximas), 350);
    };

    const comecar = () => window.setTimeout(() => folga(proximas), 1200);
    if (document.readyState === "complete") comecar();
    else window.addEventListener("load", comecar, { once: true });
    return () => {
      parado = true;
      window.removeEventListener("load", comecar);
    };
  }, []);
}
