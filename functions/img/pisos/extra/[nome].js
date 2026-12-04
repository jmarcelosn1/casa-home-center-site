// /img/pisos/extra/<id>-v<n>.webp e …-ambiente.webp: a foto pequena e a do ambiente das peças
// cadastradas pelo painel (functions/_pecas.js).
import { servirFoto } from "../../../_pecas.js";

export const onRequestGet = ({ params, env }) => servirFoto(env, params.nome, false);
