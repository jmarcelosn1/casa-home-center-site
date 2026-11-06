import { INSTAGRAM, INSTAGRAM_USUARIO } from "@/lib/contato";
import { rastrear } from "@/lib/rastreio";
import { IconeInstagram } from "./Icones";

/*
  Chamada para o Instagram, sem grade de fotos (as fotos da loja já estão na busca do início).
  Para mostrar as publicações ao vivo, ligue um serviço de feed (Behold, SnapWidget ou a Instagram
  Graph API numa função do servidor, que guarda o token) e renderize aqui o JSON que ele devolve.
*/
export function Instagram() {
  return (
    <section aria-labelledby="insta-titulo" className="contorno bg-amarelo py-12 text-carvao sm:py-14">
      <div className="largura revela flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <h2 id="insta-titulo" className="titulo text-[clamp(1.9rem,5vw,3rem)]">
            {INSTAGRAM_USUARIO}
          </h2>
          <p className="mt-1 font-medium">12,1 mil seguidores acompanham as novidades da loja.</p>
        </div>
        <a
          href={INSTAGRAM}
          target="_blank"
          rel="noopener"
          onClick={() => rastrear("clique_instagram", { origem: "secao" })}
          className="botao botao-escuro"
        >
          <IconeInstagram tamanho={20} />
          Seguir no Instagram
        </a>
      </div>
    </section>
  );
}
