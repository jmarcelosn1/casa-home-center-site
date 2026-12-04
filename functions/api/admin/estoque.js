// POST /api/admin/estoque: grava a lista de peças em estoque (a senha já foi conferida na porta).
// Só aceita códigos que existem no site (public/pisos.json), sem repetir, e guarda a versão anterior.
import { codigosValidos, gravar, json, lerEstoque } from "./_estoque.js";

export async function onRequestPost({ request, env, data }) {
  let corpo;
  try {
    corpo = await request.json();
  } catch {
    return json({ erro: "Pedido inválido" }, 400);
  }
  const ids = corpo?.ids;
  if (!Array.isArray(ids) || ids.length > 2000 || !ids.every((i) => typeof i === "string" && /^[a-z]+-\d+$/.test(i)))
    return json({ erro: "Lista inválida" }, 400);
  const validos = await codigosValidos(env, request);
  const novos = [...new Set(ids)];
  if (validos && novos.some((i) => !validos.has(i))) return json({ erro: "A lista tem peça que não existe no site" }, 400);
  const atual = await lerEstoque(env);
  return json(await gravar(env, data, atual, novos));
}
