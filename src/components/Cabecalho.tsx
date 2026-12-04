import { useEffect, useState } from "react";
import { abrirWhatsApp, MENSAGEM } from "@/lib/contato";
import { cn } from "@/lib/utils";
import { IconeWhatsApp } from "./Icones";
import { BotaoMenu, MenuCinetico } from "./ui/sterling-gate-kinetic-navigation";

const MENU = [
  { href: "#inicio", rotulo: "Início" },
  { href: "#fabrica-de-cores", rotulo: "Fábrica de cores" },
  { href: "#pisos", rotulo: "Pisos" },
  // abre direto a página do Quem somos, com a história inteira (src/components/Historia.tsx)
  { href: "#quem-somos", rotulo: "Quem somos" },
  { href: "#lojas", rotulo: "Lojas" },
  { href: "#contato", rotulo: "Contato" },
];

export function Cabecalho() {
  const [rolou, setRolou] = useState(false);
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    const onScroll = () => setRolou(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [aberto]);

  return (
    <header
      className={cn(
        "cabecalho fixed inset-x-0 top-0 z-50 h-(--header-h) transition-[background-color,box-shadow] duration-300",
        rolou || aberto
          ? "bg-carvao/95 shadow-[0_10px_30px_-15px_rgb(0_0_0/0.6)] backdrop-blur-md"
          : // no topo, um escurecido leve atrás do logo e do menu: sobre o céu claro do vídeo eles sumiam
            "bg-[linear-gradient(to_bottom,rgb(0_0_0/0.6),rgb(0_0_0/0.25)_60%,transparent)]",
      )}
    >
      <div className="contorno largura flex h-full items-center gap-4">
        <a href="#inicio" className="flex shrink-0 items-center" aria-label="Casa Home Center, início">
          {/* o logo deitado, como a loja prefere no cabeçalho fixo */}
          <img
            src="/img/logo-lateral-150.webp"
            srcSet="/img/logo-lateral-150.webp 150w, /img/logo-lateral-267.webp 267w"
            sizes="(min-width: 1024px) 147px, 134px"
            width={267}
            height={80}
            alt="Casa Home Center"
            className="h-10 w-auto lg:h-11"
          />
        </a>

        <button
          type="button"
          onClick={() => abrirWhatsApp(MENSAGEM.vendedor, "cabecalho")}
          className="botao botao-amarelo botao-sm ml-auto whitespace-nowrap"
        >
          <IconeWhatsApp tamanho={18} />
          <span className="hidden sm:inline">Fale com um vendedor</span>
          <span className="sm:hidden">WhatsApp</span>
        </button>

        <BotaoMenu aberto={aberto} controla="menu-celular" onClick={() => setAberto((a) => !a)} />
      </div>

      {/* menu em tela cheia (celular e computador): painéis amarelo, grafite e carvão entrando da direita */}
      <MenuCinetico
        id="menu-celular"
        aberto={aberto}
        fechar={() => setAberto(false)}
        itens={MENU}
        rodape={
          <>
            <button
              type="button"
              onClick={() => {
                setAberto(false);
                abrirWhatsApp(MENSAGEM.vendedor, "menu");
              }}
              className="botao botao-amarelo w-full"
            >
              <IconeWhatsApp tamanho={20} />
              Fale com um vendedor
            </button>
            <p className="mt-4 text-sm text-giz/60">Miranda do Norte · Itapecuru-Mirim, MA</p>
          </>
        }
      />
    </header>
  );
}
