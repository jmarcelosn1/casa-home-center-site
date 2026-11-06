import midia from "@/data/midia.json";
import { abrirWhatsApp, MENSAGEM } from "@/lib/contato";

/*
  O banner da loja logo depois do início. Ele já traz logo, chamada e o "Compre já", então entra
  inteiro, sem texto por cima; o clique leva ao WhatsApp. Aparece quando existir
  fontes/fotos/banner.(png|jpg|webp) e o `npm run images` tiver rodado.
*/
export function Banner() {
  const b = midia.banner as { w: number; h: number } | null;
  if (!b) return null;
  return (
    <section aria-label="Casa Home Center: construção, reforma e decoração" className="bg-preto">
      <button
        type="button"
        onClick={() => abrirWhatsApp(MENSAGEM.vendedor, "banner")}
        className="block w-full cursor-pointer"
        aria-label="Falar com um vendedor pelo WhatsApp"
      >
        <img
          src="/img/banner-960.webp"
          srcSet="/img/banner-960.webp 960w, /img/banner-1600.webp 1600w"
          sizes="100vw"
          width={b.w}
          height={b.h}
          loading="lazy"
          decoding="async"
          alt="Construção, reforma e decoração com qualidade e economia. Tudo para sua casa em um só lugar."
          className="mx-auto block h-auto w-full max-w-[1600px]"
        />
      </button>
    </section>
  );
}
