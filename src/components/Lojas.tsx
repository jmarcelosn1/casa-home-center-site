import { useEffect, useState } from "react";
import { horarioTexto, LOJAS, type Loja, mapaEmbed, rota, situacao } from "@/data/lojas";
import { TELEFONE } from "@/lib/contato";
import { IconeCheck, IconePino, IconeRota } from "./Icones";

const DIFERENCIAIS = [
  "Variedade de produtos",
  "Atendimento especializado",
  "Qualidade e confiança",
  "Soluções para construção e reforma",
  "Economia e praticidade",
];

/* As duas lojas, cada uma com a foto dela. A história da loja fica na seção anterior (Historia.tsx). */
export function Lojas() {
  return (
    <section id="lojas" aria-labelledby="lojas-titulo" className="contorno bg-cimento py-16 sm:py-24">
      <div className="largura">
        <div className="revela grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <p className="rotulo text-mudo">Nossas lojas</p>
            <h2 id="lojas-titulo" className="titulo titulo-secao mt-3 max-w-[14ch]">
              Duas lojas no Maranhão
            </h2>
          </div>
          <div>
            <p className="texto-apoio max-w-[46ch] text-mudo">
              Miranda do Norte e Itapecuru-Mirim, com tudo para construir, reformar e decorar.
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
                className="revela group flex flex-col overflow-hidden rounded-3xl bg-giz shadow-[0_20px_50px_-30px_rgb(0_0_0/0.35)]"
              >
                <figure className="foto foto-veu">
                  <img
                    src={`/img/${l.foto}-960.webp`}
                    srcSet={`/img/${l.foto}-960.webp 960w, /img/${l.foto}-1600.webp 1600w`}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    width={960}
                    height={540}
                    loading="lazy"
                    decoding="async"
                    alt={l.fotoAlt}
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <figcaption className="legenda">Casa Home Center · {l.cidade}</figcaption>
                </figure>
                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <p className="flex items-center gap-1.5 text-xs font-bold tracking-[0.12em] text-mudo uppercase">
                    <IconePino tamanho={14} />
                    Loja {l.uf}
                  </p>
                  <h3 className="titulo mt-1.5 text-[clamp(1.9rem,4vw,2.6rem)]">{l.cidade}</h3>
                  <Situacao loja={l} />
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
                        {horarioTexto(l).map((h) => (
                          <span key={h} className="block">
                            {h}
                          </span>
                        ))}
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
                  <div className="mt-auto grid gap-2.5 pt-7 sm:flex sm:flex-wrap">
                    <a
                      href={rota(l)}
                      target="_blank"
                      rel="noopener"
                      className="botao botao-amarelo botao-sm whitespace-nowrap"
                    >
                      <IconeRota tamanho={18} />
                      Como chegar
                    </a>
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

/*
  O aviso de cada loja escolhido no painel (aba "Aberta / Fechada", /api/lojas): "auto" segue o
  horário; "aberta" e "fechada" fixam o aviso (feriado, fechou mais cedo); "oculta" tira o aviso.
  Sem resposta (sem internet, função fora do ar), vale o horário. Pedido uma vez só para as duas lojas.
*/
type Modo = "auto" | "aberta" | "fechada" | "oculta";
let modos: Promise<Record<string, Modo>> | null = null;
const lerModos = () => {
  modos ??= fetch("/api/lojas", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}));
  return modos;
};

/**
  "Aberta agora · fecha às 18h" ou "Fechada · abre amanhã às 8h", no horário do Maranhão, ou o que a
  loja fixou no painel. Só aparece depois que a página abre no navegador (a versão pronta do servidor
  não sabe a hora de quem visita) e se atualiza a cada minuto.
*/
function Situacao({ loja }: { loja: Loja }) {
  const [agora, setAgora] = useState<ReturnType<typeof situacao> | null>(null);
  const [modo, setModo] = useState<Modo | null>(null);
  useEffect(() => {
    let vivo = true;
    lerModos().then((m) => vivo && setModo(m[loja.id] ?? "auto"));
    const ver = () => setAgora(situacao(loja));
    ver();
    const id = window.setInterval(ver, 60_000);
    return () => {
      vivo = false;
      window.clearInterval(id);
    };
  }, [loja]);
  if (modo === "oculta") return null;
  if (modo === "aberta") return <Aviso aberta texto="Aberta agora" />;
  if (modo === "fechada") return <Aviso aberta={false} texto="Fechada no momento" />;
  if (!agora || !modo) return <p className="mt-2 h-7" aria-hidden="true" />;
  return <Aviso aberta={agora.aberta} texto={agora.texto} />;
}

function Aviso({ aberta, texto }: { aberta: boolean; texto: string }) {
  return (
    <p
      className={`mt-2 inline-flex h-7 items-center gap-2 self-start rounded-full px-3 text-[0.8125rem] font-bold ${
        aberta ? "bg-zap-escuro text-giz" : "bg-carvao/8 text-texto"
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-2 rounded-full ${aberta ? "bg-giz motion-safe:animate-pulse" : "bg-mudo"}`}
      />
      {texto}
    </p>
  );
}
