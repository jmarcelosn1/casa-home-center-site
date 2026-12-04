// A abertura do site (src/components/ui/woodpeck-hero-landing-animation.tsx) aparece toda vez que a
// página carrega (pedido da loja: a cada recarga). Quem prefere menos movimento no aparelho não vê
// (o CSS cuida disso).
//
// Vídeo do topo adiantado: assim que o HTML chega (antes do resto do site ficar pronto), o vídeo já
// começa a baixar e a tocar, escondido atrás da abertura. Quando o carregando termina, ele já está
// rodando. Se o aparelho bloquear o play automático (Modo Pouca Energia do iPhone), o vídeo some na hora
// (fica a foto da loja, sem o botão de play do iPhone) e a abertura não espera por ele.
document.addEventListener("DOMContentLoaded", () => {
  const v = document.querySelector("video.hfh-video");
  if (!v) return;
  v.muted = true;
  const p = v.play();
  if (p && p.catch) p.catch(() => v.classList.add("hfh-parado"));
});
