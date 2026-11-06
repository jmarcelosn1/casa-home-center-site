import { CATEGORIAS, type CategoriaId } from "@/data/categorias";
import { LOJAS, mapa } from "@/data/lojas";
import { INSTAGRAM, INSTAGRAM_USUARIO, MENSAGEM, SLOGAN, TELEFONE, whatsapp } from "@/lib/contato";
import { IconeInstagram, IconeWhatsApp } from "./Icones";

export function Rodape({ mostrar }: { mostrar: (id: CategoriaId, origem: string) => void }) {
  const ano = 2026;
  return (
    <footer className="bg-preto text-giz">
      <div className="contorno pt-16 pb-28 sm:pb-12">
        <div className="largura">
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
            <div>
              <img
                src="/img/logo-240.webp"
                srcSet="/img/logo-240.webp 240w, /img/logo-480.webp 480w"
                sizes="150px"
                width={946}
                height={598}
                alt="Casa Home Center"
                loading="lazy"
                className="h-20 w-auto"
              />
              <p className="mt-4 max-w-[28ch] text-nevoa">{SLOGAN}</p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <a
                  href={whatsapp(MENSAGEM.vendedor)}
                  target="_blank"
                  rel="noopener"
                  className="botao botao-zap botao-sm"
                >
                  <IconeWhatsApp tamanho={18} />
                  {TELEFONE}
                </a>
                <a
                  href={INSTAGRAM}
                  target="_blank"
                  rel="noopener"
                  className="botao botao-sm bg-giz/10 text-giz hover:bg-giz/20"
                >
                  <IconeInstagram tamanho={18} />
                  {INSTAGRAM_USUARIO}
                </a>
              </div>
            </div>

            <nav aria-label="Institucional">
              <p className="text-xs font-bold tracking-[0.12em] text-amarelo uppercase">A loja</p>
              <ul className="mt-4 flex flex-col gap-2.5 text-nevoa">
                {[
                  ["#fabrica-de-cores", "Fábrica de cores"],
                  ["#sobre", "Sobre nós"],
                  ["#contato", "Pedir orçamento"],
                  ["#lojas", "Nossas lojas"],
                  ["/privacidade.html", "Política de privacidade"],
                ].map(([href, t]) => (
                  <li key={href}>
                    <a href={href} className="transition-colors hover:text-giz">
                      {t}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Categorias">
              <p className="text-xs font-bold tracking-[0.12em] text-amarelo uppercase">Categorias</p>
              <ul className="mt-4 flex flex-col gap-2.5 text-nevoa">
                {CATEGORIAS.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => mostrar(c.id, "rodape")}
                      className="text-left transition-colors hover:text-giz"
                    >
                      {c.nome}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <p className="text-xs font-bold tracking-[0.12em] text-amarelo uppercase">Localidades</p>
              <ul className="mt-4 flex flex-col gap-4">
                {LOJAS.map((l) => (
                  <li key={l.id}>
                    <a href={mapa(l)} target="_blank" rel="noopener" className="group block">
                      <span className="block font-semibold group-hover:text-amarelo">{l.cidade}</span>
                      <span className="block text-sm text-nevoa">
                        {l.endereco ?? "Maranhão"} · ver no mapa
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-14 flex flex-col gap-3 border-t border-giz/10 pt-6 text-sm text-nevoa sm:flex-row sm:items-center sm:justify-between">
            <p>© {ano} Casa Home Center. Miranda do Norte e Itapecuru-Mirim, MA.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
