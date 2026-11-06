// Gera as imagens do site a partir de fontes/ (fotos que a loja mandou).
//   public/img/fundos/<id>-<w>.webp     Fábrica de Cores, thinner e as duas lojas
//   public/img/banner-<w>.webp          o banner depois do início (se fontes/fotos/banner.* existir)
//   public/img/logo-<w>.webp            o logo com fundo transparente (o original vem sobre preto)
//   ícones (favicon, apple-touch, 192, 512) e public/img/og-casa.jpg (1200×630)
//   src/data/midia.json                 medidas do banner (ou null, e a seção não aparece)
// As subcategorias da busca são desenhos em SVG (src/components/Desenhos.tsx), não passam por aqui.
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const F = "fontes";
const P = "public/img";
// apaga só os arquivos: com a prévia aberta, o Windows segura as pastas
for (const d of ["fundos"]) {
  mkdirSync(`${P}/${d}`, { recursive: true });
  for (const arq of readdirSync(`${P}/${d}`)) rmSync(`${P}/${d}/${arq}`, { force: true });
}
// pastas de versões antigas do site
for (const d of ["categorias", "insta", "produtos", "subs"])
  rmSync(`${P}/${d}`, { recursive: true, force: true });

const CARVAO = "#18181a";

/** Recorta, redimensiona para cada largura e grava em webp. */
async function gera(pasta, id, arq, corte, larguras, qualidade = 76) {
  let img = sharp(`${F}/${arq}`);
  if (corte) img = img.extract(corte);
  const buf = await img.toBuffer();
  const { width } = await sharp(buf).metadata();
  for (const w of larguras) {
    await sharp(buf)
      .resize({ width: w, kernel: "lanczos3" })
      .sharpen({ sigma: w > width ? 0.7 : 0.35 })
      .webp({ quality: qualidade, effort: 5 })
      .toFile(`${pasta ? `${P}/${pasta}` : P}/${id}-${w}.webp`);
  }
}

// Fotos grandes: a Fábrica de Cores, as latas vermelhas de thinner e as duas lojas.
// Itapecuru-Mirim é um quadro do vídeo de entrada (fachada inteira); Miranda do Norte é a foto da fachada.
const FUNDOS = {
  "fabrica-cores": { arq: "fotos/fabrica-cores.webp" },
  thinner: { arq: "fotos/thinner.webp" },
  "loja-miranda": { arq: "fotos/fachada.webp" },
  "loja-itapecuru": { arq: "quadros/entrada-0.jpg" },
};
for (const [id, { arq }] of Object.entries(FUNDOS)) await gera("fundos", id, arq, null, [960, 1600], 72);

// Banner depois do início: entra quando a loja mandar o arquivo para fontes/fotos/banner.(png|jpg|webp).
const midia = { banner: null };
const banner = ["png", "jpg", "jpeg", "webp"].map((e) => `${F}/fotos/banner.${e}`).find((a) => existsSync(a));
for (const w of [960, 1600]) rmSync(`${P}/banner-${w}.webp`, { force: true });
if (banner) {
  const { width, height } = await sharp(banner).metadata();
  midia.banner = { w: width, h: height };
  await gera(null, "banner", banner.replace(`${F}/`, ""), null, [960, 1600], 80);
}
writeFileSync("src/data/midia.json", `${JSON.stringify(midia, null, 2)}\n`);

/*
  O logo chega branco e amarelo sobre preto (#181818). A transparência sai da luz de cada pixel:
  o que é fundo some, o que é letra fica, e a borda suavizada é "desmisturada" do preto para não
  deixar halo escuro sobre o grafite do site.
*/
async function logoTransparente(corte) {
  const { data, info } = await sharp(`${F}/fotos/logo.webp`)
    .extract(corte)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(info.width * info.height * 4);
  const FUNDO = 24;
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = Math.min(1, Math.max(0, (Math.max(r, g, b) - FUNDO - 6) / (200 - FUNDO)));
    const tira = (c) => (a > 0 ? Math.min(255, Math.max(0, (c - FUNDO * (1 - a)) / a)) : 0);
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
const logo = await logoTransparente({ left: 140, top: 240, width: 990, height: 640 });
for (const w of [240, 480]) {
  await sharp(logo)
    .resize({ width: w, kernel: "lanczos3" })
    .webp({ quality: 90, alphaQuality: 95 })
    .toFile(`${P}/logo-${w}.webp`);
}
const logoInfo = await sharp(logo).metadata();
console.log(`logo: ${logoInfo.width}×${logoInfo.height}`);

// Ícones: só o telhado com a faixa amarela, sobre o carvão do logo.
const telhado = await logoTransparente({ left: 180, top: 240, width: 910, height: 460 });
const icone = async (lado, saida) => {
  const marca = await sharp(telhado)
    .resize({ width: Math.round(lado * 0.8) })
    .png()
    .toBuffer();
  await sharp({ create: { width: lado, height: lado, channels: 4, background: CARVAO } })
    .composite([{ input: marca, gravity: "center" }])
    .png()
    .toFile(saida);
};
await icone(32, "public/favicon-32.png");
await icone(180, "public/apple-touch-icon.png");
await icone(192, "public/icon-192.png");
await icone(512, "public/icon-512.png");

// Compartilhamento: a fachada da loja em 1200×630.
await sharp(`${F}/fotos/fachada.webp`)
  .resize(1200, 630, { fit: "cover", position: "centre" })
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(`${P}/og-casa.jpg`);

console.log("imagens prontas");
