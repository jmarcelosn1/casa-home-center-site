/*
  Os desenhos em pixel art do provador de cores (Parede.tsx): o pintor da loja, o baldinho de tinta, o
  respingo e os pingos da tinta escorrendo. Cada desenho é uma lista de linhas e cada letra é um pixel
  com a cor da PALETA ("." é transparente). T, t e L são a tinta: a cor escolhida, um tom mais escuro e
  um brilho — o Parede.tsx troca essas três pela cor do momento.

  O pintor olha para a esquerda e tem 16 × 24 pixels. Os quadros de andar seguem o jeito dos jogos
  antigos: com as pernas abertas o corpo desce um pixel, com as pernas juntas ele sobe.
*/
export type Desenho = readonly string[];

export const PALETA: Readonly<Record<string, string>> = {
  o: "#23252a", // contorno
  Y: "#ffd404", // amarelo da loja (boné e camisa)
  y: "#d6a800", // sombra do amarelo
  W: "#ffffff", // brilho
  K: "#f2c39f", // pele
  k: "#d79c76", // sombra da pele
  h: "#5b3a26", // cabelo
  P: "#454950", // calça grafite
  p: "#2a2c30", // sombra da calça
  B: "#151517", // sapato
  M: "#b4bcc4", // lata do balde
  m: "#7d858e", // sombra da lata
};

const VAZIA = "................";

/* cabeça (10 linhas): boné com a aba para a esquerda, olho, orelha e cabelo atrás */
const CABECA = [
  "......oooooo....",
  ".....oYYYYWYo...",
  "....oYYYYYYYYo..",
  ".ooooYYYYYYYyo..",
  "oYYYYyyyyyyyyo..",
  ".ooooKKKKKhhho..",
  "....oKoKKKkhho..",
  "....oKKKKKKKho..",
  "....okKKKKKKo...",
  ".....ooKKkoo....",
];

/* tronco (7 linhas) com o baldinho seguro na frente do peito: a tinta aparece na boca do balde */
const TRONCO_BALDE = [
  ".ooooooooYYYYo..",
  ".oTTTTTToYYYyo..",
  ".otTTTTtoYYYyo..",
  ".oMWMMMmKYYYyo..",
  ".oYoYYYYoYYYyo..",
  ".oMMMMmmoyyyyo..",
  "..oooooo.oPPPo..",
];

/* tronco com os braços esticados para a frente: o instante em que o balde sai da mão */
const TRONCO_JOGA = [
  "....oYYYYYYYYo..",
  "ooooYYYYYYYYyo..",
  "KKYYYYYYooYYyo..",
  "KkoooooYYYYYyo..",
  "oo..oYYYYYYYyo..",
  "....oyyyyyyyyo..",
  ".....oPPPPPPo...",
];

/* tronco de mãos vazias, com o braço da frente solto ao lado do corpo */
const TRONCO_SOLTO = [
  "....oYYYYYYYYo..",
  "...oYYYYYYYYyo..",
  "...oYYYYooYYyo..",
  "...oYyYYYYYYyo..",
  "...oKoYYYYYYyo..",
  "...oKoyyyyyyyo..",
  "...oo.oPPPPPo...",
];

/* pernas juntas (7 linhas): o meio do passo */
const PERNAS_JUNTAS = [
  ".....oPPPPPPo...",
  ".....oPPPPPpo...",
  "......oPPPPo....",
  "......oPPpPo....",
  "......oPPpPo....",
  ".....oBBBBBo....",
  ".....ooooooo....",
];

/* pernas abertas (6 linhas): o pé da frente no chão; o corpo desce um pixel */
const PERNAS_ABERTAS = [
  ".....oPPPPPPo...",
  "....oPPPooPPPo..",
  "...oPPPo..oPPo..",
  "..oPPPo....oPPo.",
  ".oBBBBo....oBBBo",
  ".oooooo....ooooo",
];

/* passo largo (7 linhas) para dar impulso no arremesso */
const PERNAS_PASSO = [
  ".....oPPPPPPo...",
  ".....oPPPooPPo..",
  "....oPPPo..oPPo.",
  "...oPPPo....oPPo",
  "..oPPPo.....oPPo",
  ".oBBBBo....oBBBo",
  ".oooooo....ooooo",
];

/**
  Os cinco quadros do pintor, na ordem da tira que o CSS percorre: andando com o balde (pé no chão,
  meio do passo), arremessando, e andando de mãos vazias (pé no chão, meio do passo).
*/
export const PINTOR: readonly Desenho[] = [
  [VAZIA, ...CABECA, ...TRONCO_BALDE, ...PERNAS_ABERTAS],
  [...CABECA, ...TRONCO_BALDE, ...PERNAS_JUNTAS],
  [...CABECA, ...TRONCO_JOGA, ...PERNAS_PASSO],
  [VAZIA, ...CABECA, ...TRONCO_SOLTO, ...PERNAS_ABERTAS],
  [...CABECA, ...TRONCO_SOLTO, ...PERNAS_JUNTAS],
];

/** O baldinho voando (8 × 9): alça, boca com a tinta, lata com brilho e o rótulo amarelo da loja. */
export const BALDE: Desenho = [
  "..oooo..",
  ".o....o.",
  "oooooooo",
  "oTTTTTTo",
  "otTTTTto",
  "oMWMMMmo",
  "oYoYYYYo",
  "oMMMMmmo",
  ".oooooo.",
];

/** O respingo onde o balde bate (14 × 12): a mancha, gotas soltas, brilho em cima e sombra embaixo. */
export const RESPINGO: Desenho = [
  ".....T..T.....",
  "..T..TTTT..T..",
  "...TTTTTTTTT..",
  ".TTTLLTTTTTTT.",
  "TTTLLTTTTTTTTT",
  ".TTLTTTTTTTTT.",
  "..TTTTTTTTTTT.",
  ".TTTTTTTTTTTTT",
  "..TTTTTTTTTTt.",
  "...tTTTTTTtt..",
  "..T..tTTt..T..",
  "......t.......",
];

/**
  Os pingos na borda de baixo da tinta que escorre (80 colunas × 8 linhas): grupos de 1 a 3 colunas
  com comprimentos variados, e a ponta de cada pingo num tom mais escuro. Sempre o mesmo desenho.
*/
function gerarPingos(): Desenho {
  const colunas = 80;
  const linhas = 8;
  const alturas: number[] = [];
  let semente = 20221;
  const sorteio = (n: number) => {
    semente = (Math.imul(semente, 1664525) + 1013904223) >>> 0;
    return (semente >>> 8) % n;
  };
  while (alturas.length < colunas) {
    const largura = 1 + sorteio(3);
    // quase todo grupo pinga (1 a 8 pixels); de vez em quando um pingo bem comprido
    const altura = sorteio(5) === 0 ? linhas : 1 + sorteio(5);
    for (let k = 0; k < largura && alturas.length < colunas; k++) {
      // as beiradas do pingo são um pixel mais curtas: a ponta fica arredondada
      const beirada = largura > 2 && (k === 0 || k === largura - 1);
      alturas.push(Math.max(0, altura - (beirada ? 1 : 0)));
    }
  }
  return Array.from({ length: linhas }, (_, y) =>
    alturas.map((a) => (y < a - 1 ? "T" : y === a - 1 ? "t" : ".")).join(""),
  );
}

export const PINGOS: Desenho = gerarPingos();
