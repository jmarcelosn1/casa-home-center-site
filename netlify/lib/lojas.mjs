// O aviso "Aberta / Fechada" de cada loja no site, escolhido no painel:
//   "lojas" → { itapecuru: "auto", miranda: "fechada" }
// "auto" (o normal) segue o horário da loja; "aberta" e "fechada" fixam o aviso (feriado, fechou mais
// cedo, abriu num domingo); "oculta" tira o aviso do site. O site lê em /api/lojas (src/components/Lojas.tsx).
import { loja } from "./comum.mjs";

export const LOJAS_IDS = ["itapecuru", "miranda"];
export const MODOS = ["auto", "aberta", "fechada", "oculta"];

export async function lerLojas() {
  const s = (await loja().get("lojas", { type: "json" })) ?? {};
  return Object.fromEntries(LOJAS_IDS.map((id) => [id, MODOS.includes(s[id]) ? s[id] : "auto"]));
}

export const gravarLojas = (s) => loja().setJSON("lojas", s);
