// Imagens que a loja mandou depois da primeira versão do site (fontes em fontes/, fora do git):
//   public/img/logo-lateral-<w>.webp     o logo deitado (casinha à esquerda), o do cabeçalho
//   public/img/fabrica-cores-<w>.webp     a foto da Fábrica de Cores com a placa da parede refeita
//   public/img/historia/<id>-<w>.webp     as fotos da linha do tempo (2000, 2020, 2021, 2022, 2024)
//   public/img/historia/loja-itapecuru-<w>.webp   a fachada de Itapecuru-Mirim para o cartão da loja
// Rode com: npm run historia
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const F = "fontes";
const P = "public/img";
mkdirSync(`${P}/historia`, { recursive: true });

/*
  O logo lateral chega branco e amarelo sobre cinza-escuro (#212121). Mesma conta do logo empilhado
  (tools/build-images.mjs): a transparência sai da luz de cada pixel e a borda suavizada é
  "desmisturada" do fundo para não deixar halo escuro.
*/
async function semFundo(arq, fundo) {
  const { data, info } = await sharp(arq).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const a = Math.min(1, Math.max(0, (Math.max(r, g, b) - fundo - 6) / (200 - fundo)));
    const tira = (c) => (a > 0 ? Math.min(255, Math.max(0, (c - fundo * (1 - a)) / a)) : 0);
    out[j] = tira(r);
    out[j + 1] = tira(g);
    out[j + 2] = tira(b);
    out[j + 3] = Math.round(a * 255);
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } })
    .trim({ threshold: 1 })
    .png()
    .toBuffer();
}

const lateral = await semFundo(`${F}/logo-lateral.png`, 33);
const { width: larguraLogo } = await sharp(lateral).metadata();
for (const w of [150, larguraLogo]) {
  await sharp(lateral)
    .resize({ width: w, kernel: "lanczos3" })
    .webp({ quality: 92, alphaQuality: 100 })
    .toFile(`${P}/logo-lateral-${w}.webp`);
}
console.log(`logo lateral: ${larguraLogo}px`);

/*
  Fábrica de Cores: a montagem trazia o logo torto na placa azul da parede. A placa é pintada de novo
  na cor dela e recebe o logo lateral certo. A base é a foto já publicada (a original não está aqui).
*/
for (const w of [960, 1600]) {
  const base = `${P}/fundos/fabrica-cores-${w}.webp`;
  const s = w / 960;
  const placa = {
    left: Math.round(96 * s),
    top: Math.round(76 * s),
    width: Math.round(173 * s),
    height: Math.round(95 * s),
  };
  const { data } = await sharp(base)
    .extract({
      left: placa.left + Math.round(6 * s),
      top: placa.top + placa.height - Math.round(10 * s),
      width: 4,
      height: 4,
    })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const azul = { r: data[0], g: data[1], b: data[2], alpha: 1 };
  const logo = await sharp(lateral)
    .resize({ width: Math.round(placa.width * 0.8), kernel: "lanczos3" })
    .png()
    .toBuffer();
  const fundoPlaca = await sharp({
    create: { width: placa.width, height: placa.height, channels: 4, background: azul },
  })
    .composite([{ input: logo, gravity: "center" }])
    .png()
    .toBuffer();
  await sharp(base)
    .composite([{ input: fundoPlaca, left: placa.left, top: placa.top }])
    .webp({ quality: 74, effort: 5 })
    .toFile(`${P}/fabrica-cores-${w}.webp`);
}
console.log("fábrica de cores: placa refeita");

/*
  História em tela cheia (src/components/HistoriaFilme.tsx): cada foto vai inteira, no tamanho em que
  chegou, sem reduzir. As três primeiras vieram como print do WhatsApp (o corte só tira a moldura e a
  legenda); as duas fachadas novas vão em pé, sem corte nenhum.
*/
const TELA = {
  2000: { arq: "historia/2000.png", corte: { left: 12, top: 12, width: 600, height: 328 } },
  2020: { arq: "historia/2020.png", corte: { left: 8, top: 8, width: 446, height: 326 } },
  2021: { arq: "historia/2021.png", corte: { left: 10, top: 6, width: 444, height: 326 } },
  2022: { arq: "historia/2022-miranda.jpg" },
  2024: { arq: "historia/2024-itapecuru.jpg" },
};
for (const [id, { arq, corte }] of Object.entries(TELA)) {
  let img = sharp(`${F}/${arq}`);
  if (corte) img = img.extract(corte);
  await img.webp({ quality: 92, effort: 5 }).toFile(`${P}/historia/tela-${id}.webp`);
}

// cartão da loja de Itapecuru-Mirim (16:10)
const loja = await sharp(`${F}/historia/2024-itapecuru.jpg`)
  .extract({ left: 0, top: 430, width: 1086, height: 679 })
  .toBuffer();
for (const w of [960, 1600]) {
  await sharp(loja)
    .resize({ width: w, kernel: "lanczos3" })
    .sharpen({ sigma: w > 1086 ? 0.7 : 0.35 })
    .webp({ quality: 92, effort: 5 })
    .toFile(`${P}/historia/loja-itapecuru-${w}.webp`);
}
console.log("história: fotos prontas");
