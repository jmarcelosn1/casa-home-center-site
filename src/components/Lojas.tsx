import { LOJAS, mapa, mapaEmbed, rota } from "@/data/lojas";
import { abrirWhatsApp, MENSAGEM, SLOGAN, TELEFONE } from "@/lib/contato";
import { IconeCheck, IconePino, IconeRota, IconeWhatsApp } from "./Icones";

const DIFERENCIAIS = [
  "Variedade de produtos",
  "Atendimento especializado",
  "Qualidade e confiança",
  "Soluções para construção e reforma",
  "Economia e praticidade",
];

/* Sobre nós e as duas lojas na mesma seção: cada loja aparece com a foto dela. */
export function Lojas() {
  return (
    <section id="lojas" aria-labelledby="sobre-titulo" className="contorno bg-cimento py-16 sm:py-24">
      <div className="largura">
        <div id="sobre" className="revela grid scroll-mt-28 gap-8 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <p className="rotulo text-mudo">Sobre nós</p>
            <h2 id="sobre-titulo" className="titulo titulo-secao mt-3 max-w-[13ch]">
              {SLOGAN.replace(".", "")}
            </h2>
          </div>
          <div>
            <p className="texto-apoio max-w-[46ch] text-mudo">
              Home center em Itapecuru-Mirim e Miranda do Norte, com tudo para construir, reformar e decorar.
            </p>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2.5">
              {DIFERENCIAIS.map((d) => (
                <li key={d} className="flex items-center gap-2 text-[0.9375rem] font-semibold">
                  <span className="grid size-5 flex-none place-items-center rounded-full bg-amarelo text-carvao">
                    <IconeCheck tamanho={12} />
                  </span>
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <ul className="mt-12 grid gap-5 md:grid-cols-2">
          {LOJAS.map((l) => {
            const embed = mapaEmbed(l);
            return (
              <li
                key={l.id}
                className="revela flex flex-col overflow-hidden rounded-3xl bg-giz shadow-[0_20px_50px_-30px_rgb(0_0_0/0.35)]"
              >
                <figure className="relative">
                  <img
                    src={`/img/fundos/${l.foto}-960.webp`}
                    srcSet={`/img/fundos/${l.foto}-960.webp 960w, /img/fundos/${l.foto}-1600.webp 1600w`}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    width={960}
                    height={540}
                    loading="lazy"
                    decoding="async"
                    alt={l.fotoAlt}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </figure>
                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <p className="flex items-center gap-1.5 text-xs font-bold tracking-[0.12em] text-mudo uppercase">
                    <IconePino tamanho={14} />
                    Loja {l.uf}
                  </p>
                  <h3 className="titulo mt-1.5 text-[clamp(1.9rem,4vw,2.6rem)]">{l.cidade}</h3>
                  <dl className="mt-5 grid gap-3 text-[0.9375rem] sm:grid-cols-2">
                    <div>
                      <dt className="text-xs font-bold tracking-[0.1em] text-mudo uppercase">Endereço</dt>
                      <dd className="mt-0.5">
                        {l.endereco
                          ? `${l.endereco}${l.bairro ? `, ${l.bairro}` : ""}${l.cep ? ` · CEP ${l.cep}` : ""}`
                          : "Peça a localização pelo WhatsApp."}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-bold tracking-[0.1em] text-mudo uppercase">Horário</dt>
                      <dd className="mt-0.5">
                        {l.horario
                          ? l.horario.map((h) => (
                              <span key={h} className="block">
                                {h}
                              </span>
                            ))
                          : "Confirme com um vendedor."}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-bold tracking-[0.1em] text-mudo uppercase">WhatsApp</dt>
                      <dd className="mt-0.5">{TELEFONE}</dd>
                    </div>
                  </dl>
                  {embed ? (
                    <iframe
                      src={embed}
                      title={`Mapa da loja de ${l.cidade}`}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="mt-6 h-52 w-full rounded-xl border-0"
                    />
                  ) : null}
                  <div className="mt-auto flex flex-wrap gap-2.5 pt-7">
                    <a
                      href={rota(l)}
                      target="_blank"
                      rel="noopener"
                      className="botao botao-amarelo botao-sm flex-1 sm:flex-none"
                    >
                      <IconeRota tamanho={18} />
                      Traçar rota
                    </a>
                    <a
                      href={mapa(l)}
                      target="_blank"
                      rel="noopener"
                      className="botao botao-linha botao-sm flex-1 sm:flex-none"
                    >
                      <IconePino tamanho={18} />
                      Google Maps
                    </a>
                    <button
                      type="button"
                      onClick={() => abrirWhatsApp(MENSAGEM.loja(l.cidade), `loja:${l.id}`)}
                      className="botao botao-zap botao-sm w-full sm:w-auto"
                    >
                      <IconeWhatsApp tamanho={18} />
                      Perguntar o caminho
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
