/*
  As duas lojas. Endereços conforme as fichas da loja no Google Maps (consultadas em novembro de
  2026): Miranda do Norte com rua, número, bairro e CEP; Itapecuru-Mirim com a rua e o CEP (a ficha
  não mostrou o número), e as coordenadas do ponto no mapa, para o "Como chegar" cair na porta.
  Os horários vieram da loja (novembro de 2026). O JSON-LD do index.html tem os mesmos dados.
*/
export type Loja = {
  id: string;
  cidade: string;
  uf: "MA";
  /** public/img/<foto>-960.webp e -1600.webp */
  foto: string;
  fotoAlt: string;
  endereco: string | null;
  bairro: string | null;
  cep: string | null;
  /**
    O horário de cada dia, de domingo (0) a sábado (6): [abre, fecha] em "HH:MM", ou null se fecha.
    O site agrupa os dias iguais ("Seg a sex · 7h às 18h") e diz se a loja está aberta agora.
  */
  horario: (readonly [string, string] | null)[];
  /** O ponto exato no mapa [latitude, longitude], quando o endereço não tem número. */
  coords?: [number, number];
};

const SEMANA_7_18 = ["07:00", "18:00"] as const;
const MEIO_7_12 = ["07:00", "12:00"] as const;
const SEMANA_8_18 = ["08:00", "18:00"] as const;

export const LOJAS: Loja[] = [
  {
    id: "itapecuru",
    cidade: "Itapecuru-Mirim",
    uf: "MA",
    // foto da fachada que a loja mandou (2024), cortada em tools/build-historia.mjs
    foto: "historia/loja-itapecuru",
    fotoAlt:
      "Fachada grafite e amarela da Casa Home Center em Itapecuru-Mirim, com o logo e a betoneira na porta",
    endereco: "Rua Professor Antônio Olívio Rodrigues",
    bairro: null,
    cep: "65485-000",
    // seg a sex 8h às 18h, sáb 8h às 12h, dom fechado
    horario: [null, SEMANA_8_18, SEMANA_8_18, SEMANA_8_18, SEMANA_8_18, SEMANA_8_18, ["08:00", "12:00"]],
    coords: [-3.4035442, -44.3541892],
  },
  {
    id: "miranda",
    cidade: "Miranda do Norte",
    uf: "MA",
    foto: "historia/loja-miranda",
    fotoAlt: "Fachada da Casa Home Center em Miranda do Norte, com o logo sobre o grafite e o portal amarelo",
    endereco: "Av. do Comércio, 236",
    bairro: "Centro",
    cep: "65495-000",
    // seg a sex 7h às 18h, sáb e dom 7h às 12h
    horario: [MEIO_7_12, SEMANA_7_18, SEMANA_7_18, SEMANA_7_18, SEMANA_7_18, SEMANA_7_18, MEIO_7_12],
  },
];

/** Para onde o mapa aponta: o ponto exato quando houver, senão o endereço, senão o nome da loja na cidade. */
const destino = (l: Loja) =>
  l.coords
    ? `${l.coords[0]},${l.coords[1]}`
    : l.endereco
      ? `${l.endereco}${l.bairro ? `, ${l.bairro}` : ""}, ${l.cidade} - ${l.uf}`
      : `Casa Home Center, ${l.cidade} - ${l.uf}`;

export const mapa = (l: Loja) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destino(l))}`;
export const rota = (l: Loja) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destino(l))}`;
export const mapaEmbed = (l: Loja) =>
  l.endereco ? `https://www.google.com/maps?q=${encodeURIComponent(destino(l))}&output=embed` : null;

// #region horário
const DIA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const DIA_LONGO = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

/** "07:00" → "7h"; "07:30" → "7h30" */
const hora = (h: string) => {
  const [hh, mm] = h.split(":");
  return `${Number(hh)}h${mm === "00" ? "" : mm}`;
};
const minutos = (h: string) => {
  const [hh, mm] = h.split(":").map(Number);
  return hh * 60 + mm;
};

/**
  O horário em linhas, de segunda a domingo, juntando os dias seguidos iguais:
  ["Seg a sex · 7h às 18h", "Sáb e dom · 7h às 12h"] ou [..., "Sáb · 8h às 12h", "Dom · fechado"].
*/
export function horarioTexto(l: Loja) {
  const ordem = [1, 2, 3, 4, 5, 6, 0];
  const igual = (a: number, b: number) => JSON.stringify(l.horario[a]) === JSON.stringify(l.horario[b]);
  const linhas: string[] = [];
  for (let i = 0; i < ordem.length; ) {
    let j = i;
    while (j + 1 < ordem.length && igual(ordem[i], ordem[j + 1])) j++;
    const de = DIA[ordem[i]];
    const ate = DIA[ordem[j]].toLowerCase();
    const dias = i === j ? de : j === i + 1 ? `${de} e ${ate}` : `${de} a ${ate}`;
    const h = l.horario[ordem[i]];
    linhas.push(`${dias} · ${h ? `${hora(h[0])} às ${hora(h[1])}` : "fechado"}`);
    i = j + 1;
  }
  return linhas;
}

/**
  Se a loja está aberta agora, no horário do Maranhão (UTC−3, sem horário de verão), e o que dizer:
  "Aberta agora · fecha às 18h", "Fechada · abre hoje às 8h", "Fechada · abre amanhã às 7h".
*/
export function situacao(l: Loja, agora = new Date()) {
  const local = new Date(agora.getTime() - 3 * 3600_000);
  const dia = local.getUTCDay();
  const m = local.getUTCHours() * 60 + local.getUTCMinutes();
  const hoje = l.horario[dia];
  if (hoje && m >= minutos(hoje[0]) && m < minutos(hoje[1]))
    return { aberta: true, texto: `Aberta agora · fecha às ${hora(hoje[1])}` };
  if (hoje && m < minutos(hoje[0]))
    return { aberta: false, texto: `Fechada · abre hoje às ${hora(hoje[0])}` };
  for (let d = 1; d <= 7; d++) {
    const h = l.horario[(dia + d) % 7];
    if (h)
      return {
        aberta: false,
        texto: `Fechada · abre ${d === 1 ? "amanhã" : DIA_LONGO[(dia + d) % 7]} às ${hora(h[0])}`,
      };
  }
  return { aberta: false, texto: "Fechada" };
}
// #endregion
