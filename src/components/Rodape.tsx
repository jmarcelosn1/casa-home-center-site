import { CATEGORIAS, type CategoriaId } from "@/data/categorias";
import { LOJAS, mapa } from "@/data/lojas";
import { INSTAGRAM, INSTAGRAM_USUARIO, MENSAGEM, SLOGAN, TELEFONE, whatsapp } from "@/lib/contato";
import DuneHaulFooter from "./ui/dune-haul-footer";

/*
  O rodapé, no fim do site: a paisagem de céu azul e grama verde com a loja desenhada no horizonte e o
  caminhão da Casa Home Center passando pela estrada (src/components/ui/dune-haul-footer.tsx). Por cima,
  o cartão escuro com a logo, a frase da loja, os links, as categorias (abrem na busca do início), as
  duas lojas no mapa, o WhatsApp e o Instagram.
*/
export function Rodape({ mostrar }: { mostrar: (id: CategoriaId, origem: string) => void }) {
  return (
    <DuneHaulFooter
      name="Casa Home Center, voltar ao início"
      brandHref="#inicio"
      logo={
        <img
          src="/img/logo-lateral-150.webp"
          srcSet="/img/logo-lateral-150.webp 150w, /img/logo-lateral-267.webp 267w"
          sizes="150px"
          width={267}
          height={80}
          alt=""
          loading="lazy"
          decoding="async"
        />
      }
      tagline={`${SLOGAN} Material de construção, tintas, pisos e acabamentos em Miranda do Norte e Itapecuru-Mirim.`}
      columns={[
        {
          title: "A loja",
          links: [
            { label: "Fábrica de cores", href: "#fabrica-de-cores" },
            { label: "Pisos e porcelanatos", href: "#pisos" },
            { label: "Quem somos", href: "#quem-somos" },
            { label: "Pedir orçamento", href: "#contato" },
            { label: "Nossas lojas", href: "#lojas" },
            { label: "Política de privacidade", href: "/privacidade.html" },
          ],
        },
        {
          title: "Categorias",
          links: CATEGORIAS.map((c) => ({ label: c.nome, onClick: () => mostrar(c.id, "rodape") })),
        },
        {
          title: "Localidades",
          links: LOJAS.map((l) => ({
            label: l.cidade,
            sub: `${l.endereco ?? "Maranhão"} · ver no mapa`,
            href: mapa(l),
            external: true,
          })),
        },
      ]}
      socials={[
        { icon: "whatsapp", href: whatsapp(MENSAGEM.vendedor), label: `WhatsApp ${TELEFONE}` },
        { icon: "instagram", href: INSTAGRAM, label: `Instagram ${INSTAGRAM_USUARIO}` },
      ]}
      copyright="© 2026 Casa Home Center. Miranda do Norte e Itapecuru-Mirim, MA."
    />
  );
}
