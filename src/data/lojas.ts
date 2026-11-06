/*
  As duas lojas. Só o que a loja já informou está preenchido (as cidades, na bio do Instagram).
  Quando a loja mandar, preencha `endereco`, `horario` e `cep`: o cartão passa a mostrar o
  endereço, o mapa usa o endereço exato e o JSON-LD do index.html deve receber os mesmos dados.
*/
export type Loja = {
  id: string;
  cidade: string;
  uf: "MA";
  /** public/img/fundos/<foto>-960.webp e -1600.webp */
  foto: string;
  fotoAlt: string;
  endereco: string | null;
  bairro: string | null;
  cep: string | null;
  /** Ex.: ["Seg a sex, 7h às 18h", "Sáb, 7h às 13h"] */
  horario: string[] | null;
};

export const LOJAS: Loja[] = [
  {
    id: "itapecuru",
    cidade: "Itapecuru-Mirim",
    uf: "MA",
    // quadro do vídeo de entrada que a loja mandou
    foto: "loja-itapecuru",
    fotoAlt: "Fachada grafite e amarela da Casa Home Center em Itapecuru-Mirim",
    endereco: null,
    bairro: null,
    cep: null,
    horario: null,
  },
  {
    id: "miranda",
    cidade: "Miranda do Norte",
    uf: "MA",
    foto: "loja-miranda",
    fotoAlt: "Fachada da Casa Home Center em Miranda do Norte, com o logo sobre o grafite e o portal amarelo",
    endereco: null,
    bairro: null,
    cep: null,
    horario: null,
  },
];

const destino = (l: Loja) =>
  l.endereco
    ? `${l.endereco}${l.bairro ? `, ${l.bairro}` : ""}, ${l.cidade} - ${l.uf}`
    : `Casa Home Center, ${l.cidade} - ${l.uf}`;

export const mapa = (l: Loja) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destino(l))}`;
export const rota = (l: Loja) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destino(l))}`;
export const mapaEmbed = (l: Loja) =>
  l.endereco ? `https://www.google.com/maps?q=${encodeURIComponent(destino(l))}&output=embed` : null;
