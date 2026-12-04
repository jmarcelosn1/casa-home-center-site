// /img/pisos/peca/extra/<id>-v<n>.webp: a foto grande das peças cadastradas pelo painel (a da peça em
// 3D e da foto ampliada), em functions/_pecas.js.
import { servirFoto } from "../../../../_pecas.js";

export const onRequestGet = ({ params, env }) => servirFoto(env, params.nome, true);
