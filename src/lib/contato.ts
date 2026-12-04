import { rastrear } from "./rastreio";

// Contatos da bio do Instagram (@acasahomecenter): WhatsApp (98) 98120-0074.
export const WHATSAPP = "5598981200074";
export const TELEFONE = "(98) 98120-0074";
export const INSTAGRAM = "https://www.instagram.com/acasahomecenter/";
export const INSTAGRAM_USUARIO = "@acasahomecenter";
export const SLOGAN = "Ajudando a construir seu sonho.";

export function whatsapp(texto: string) {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
}

const OI = "Olá, Casa Home Center!";

/** Mensagens prontas: cada botão abre o WhatsApp já dizendo o que a pessoa quer. */
export const MENSAGEM = {
  vendedor: `${OI} Vim pelo site e quero falar com um vendedor.`,
  categoria: (nome: string) =>
    `${OI} Estou procurando ${nome.toLowerCase()}. Pode me ajudar com um orçamento?`,
  sub: (item: string, categoria: string) =>
    `${OI} Quero um orçamento de ${item.toLowerCase()} (${categoria.toLowerCase()}).`,
  busca: (termo: string) => `${OI} Procurei "${termo}" no site e não achei. Vocês trabalham com isso?`,
  loja: (cidade: string) => `${OI} Qual o endereço e o horário da loja de ${cidade}?`,
  cores: `${OI} Quero uma cor da Fábrica de Cores. Posso mandar a referência por aqui?`,
  cor: (cor: string) => `${OI} Escolhi no site a cor ${cor}. Vocês tingem na Fábrica de Cores?`,
  paleta: (cores: string[]) =>
    `${OI} Montei uma paleta no site e quero orçamento destas cores:\n${cores.map((c) => `• ${c}`).join("\n")}`,
  corFoto: `${OI} Tenho uma foto da cor que quero. Vocês acham a mais parecida na Coral ou na Iquine?`,
  pintura: `${OI} Vou pintar e quero orçamento de tinta, rolo, pincel e solvente.`,
  piso: (piso: string, area: string) =>
    `${OI} Quero orçamento deste piso que montei no site:\n${piso}${area ? `\nÁrea: ${area}` : ""}`,
  pisoFoto: `${OI} Quero ajuda para escolher o piso. Posso mandar uma foto do ambiente?`,
};

/** Abre o WhatsApp numa aba nova e registra de onde veio o clique (Analytics/Pixel, se ligados). */
export function abrirWhatsApp(texto: string, origem: string) {
  rastrear("clique_whatsapp", { origem });
  window.open(whatsapp(texto), "_blank", "noopener");
}
