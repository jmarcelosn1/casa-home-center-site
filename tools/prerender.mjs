// Escreve o HTML da página dentro de dist/index.html depois do build.
// Assim o texto, os links e a foto do início aparecem antes do JavaScript carregar
// (bom para o celular com rede fraca e para a busca local), e o React só hidrata.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const SSR = ".cache/ssr/entry-server.js";
const { render } = await import(pathToFileURL(SSR).href);

const arquivo = "dist/index.html";
const html = readFileSync(arquivo, "utf8");
const marcador = "<!--app-->";
if (!html.includes(marcador)) throw new Error(`Marcador ${marcador} não encontrado em ${arquivo}`);

writeFileSync(arquivo, html.replace(marcador, render()));
rmSync(".cache/ssr", { recursive: true, force: true });
console.log("Página pré-renderizada em", arquivo);
