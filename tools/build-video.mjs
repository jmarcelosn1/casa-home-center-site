// Junta os dois vídeos do cliente no fundo do início: a chegada na fachada e o passeio por dentro
// da loja (mais lento), com uma fusão de 1 s entre eles. Sai sem áudio, em 960×540, leve para o celular.
//   public/video/loja-960.mp4   o vídeo do fundo (H.264, faststart)
//   public/video/loja-poster.webp  o primeiro quadro, para a primeira pintura e para "menos movimento"
// Precisa do ffmpeg no PATH. Os originais ficam em fontes/videos/ (fora do git).
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const F = "fontes/videos";
const S = "public/video";
mkdirSync(S, { recursive: true });

const duracao = (arq) =>
  Number(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq])
      .toString()
      .trim(),
  );

const FUSAO = 1;
// O passeio por dentro da loja anda 1,35× mais devagar que o original. Os quadros que faltam
// são criados por interpolação de movimento (minterpolate), para a câmera não "travar".
const LENTO = 1.35;
const d1 = duracao(`${F}/entrada.mp4`);
const filtro = [
  "[0:v]scale=960:540:flags=lanczos,setsar=1,fps=24,format=yuv420p[a]",
  `[1:v]scale=960:540:flags=lanczos,setsar=1,setpts=${LENTO}*PTS,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,format=yuv420p[b]`,
  `[a][b]xfade=transition=fade:duration=${FUSAO}:offset=${(d1 - FUSAO).toFixed(3)}[v]`,
].join(";");

execFileSync(
  "ffmpeg",
  [
    "-v",
    "error",
    "-y",
    "-i",
    `${F}/entrada.mp4`,
    "-i",
    `${F}/interior.mp4`,
    "-filter_complex",
    filtro,
    "-map",
    "[v]",
    "-an",
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    "27",
    "-profile:v",
    "high",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    `${S}/loja-960.mp4`,
  ],
  { stdio: "inherit" },
);

const quadro = execFileSync("ffmpeg", [
  "-v",
  "error",
  "-ss",
  "0.4",
  "-i",
  `${S}/loja-960.mp4`,
  "-frames:v",
  "1",
  "-f",
  "image2pipe",
  "-vcodec",
  "png",
  "-",
]);
await sharp(quadro).webp({ quality: 70 }).toFile(`${S}/loja-poster.webp`);
console.log("vídeo do início pronto em", S);
