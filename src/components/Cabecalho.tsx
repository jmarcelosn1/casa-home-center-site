import { useEffect, useState } from "react";
import { abrirWhatsApp, MENSAGEM } from "@/lib/contato";
import { cn } from "@/lib/utils";
import { IconeFechar, IconeMenu, IconeWhatsApp } from "./Icones";

const MENU = [
  { href: "#inicio", rotulo: "Início" },
  { href: "#fabrica-de-cores", rotulo: "Fábrica de cores" },
  { href: "#sobre", rotulo: "Sobre nós" },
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
        "fixed inset-x-0 top-0 z-50 h-(--header-h) transition-[background-color,box-shadow] duration-300",
        rolou || aberto
          ? "bg-carvao/95 shadow-[0_10px_30px_-15px_rgb(0_0_0/0.6)] backdrop-blur-md"
          : "bg-transparent",
      )}
    >
      <div className="contorno largura flex h-full items-center gap-4">
        <a href="#inicio" className="flex shrink-0 items-center" aria-label="Casa Home Center, início">
          <img
            src="/img/logo-240.webp"
            srcSet="/img/logo-240.webp 240w, /img/logo-480.webp 480w"
            sizes="96px"
            width={946}
            height={598}
            alt="Casa Home Center"
            className="h-11 w-auto lg:h-14"
          />
        </a>

        <nav aria-label="Principal" className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-1">
            {MENU.map((m) => (
              <li key={m.href}>
                <a
                  href={m.href}
                  className="rounded-md px-3 py-2 text-[0.9375rem] font-semibold whitespace-nowrap text-giz/85 transition-colors hover:text-amarelo"
                >
                  {m.rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          onClick={() => abrirWhatsApp(MENSAGEM.vendedor, "cabecalho")}
          className="botao botao-amarelo botao-sm ml-auto whitespace-nowrap xl:ml-2"
        >
          <IconeWhatsApp tamanho={18} />
          <span className="hidden sm:inline">Fale com um vendedor</span>
          <span className="sm:hidden">WhatsApp</span>
        </button>

        <button
          type="button"
          className="grid size-11 place-items-center rounded-lg text-giz xl:hidden"
          aria-expanded={aberto}
          aria-controls="menu-celular"
          aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          onClick={() => setAberto((a) => !a)}
        >
          {aberto ? <IconeFechar tamanho={26} /> : <IconeMenu tamanho={26} />}
        </button>
      </div>

      <nav
        id="menu-celular"
        aria-label="Menu"
        hidden={!aberto}
        className="fixed inset-x-0 top-(--header-h) bottom-0 overflow-y-auto bg-carvao px-(--gutter) pt-4 pb-10 xl:hidden"
      >
        <ul className="divide-y divide-giz/10">
          {MENU.map((m) => (
            <li key={m.href}>
              <a
                href={m.href}
                onClick={() => setAberto(false)}
                className="titulo flex items-center justify-between py-4 text-[2rem] text-giz"
              >
                {m.rotulo}
                <span aria-hidden="true" className="h-[3px] w-6 bg-amarelo" />
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => {
            setAberto(false);
            abrirWhatsApp(MENSAGEM.vendedor, "menu");
          }}
          className="botao botao-amarelo mt-8 w-full"
        >
          <IconeWhatsApp tamanho={20} />
          Fale com um vendedor
        </button>
      </nav>
    </header>
  );
}
