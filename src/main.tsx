import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./App";
import { iniciarRastreio } from "./lib/rastreio";
import "./index.css";

// Com JS rodando, as seções abaixo da dobra podem entrar animadas (sem JS, tudo aparece).
document.documentElement.classList.add("js");

const raiz = document.getElementById("root");
if (!raiz) throw new Error("Elemento #root não encontrado");

const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// No build a página já vem pré-renderizada (tools/prerender.mjs); no dev, a raiz vem vazia.
if (raiz.firstElementChild) hydrateRoot(raiz, app);
else createRoot(raiz).render(app);

iniciarRastreio();
