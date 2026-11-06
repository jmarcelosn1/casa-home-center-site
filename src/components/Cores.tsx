import { useId, useState } from "react";
import { abrirWhatsApp, MENSAGEM } from "@/lib/contato";
import { rastrear } from "@/lib/rastreio";
import { cn } from "@/lib/utils";
import { IconeWhatsApp } from "./Icones";
import { Sala } from "./Sala";

/*
  Fábrica de Cores em destaque: o número (2 mil cores), a foto das máquinas, um provador de cor
  (a pessoa escolhe e vê a parede de uma sala mudar) e a foto vermelha do thinner chamando para o
  material de pintura. As cores são genéricas, com nomes nossos: a loja tinge a que o cliente mandar.
*/
type Cor = { nome: string; hex: string };

const FAMILIAS: { nome: string; cores: Cor[] }[] = [
  {
    nome: "Neutros",
    cores: [
      { nome: "Branco neve", hex: "#f7f5f0" },
      { nome: "Gelo", hex: "#e9e8e3" },
      { nome: "Off-white", hex: "#f0e8d8" },
      { nome: "Areia", hex: "#e2d2b6" },
      { nome: "Fendi", hex: "#cbbba4" },
      { nome: "Camurça", hex: "#b39977" },
      { nome: "Cinza claro", hex: "#cfcfcb" },
      { nome: "Concreto", hex: "#9c9d9a" },
      { nome: "Grafite", hex: "#4a4d52" },
    ],
  },
  {
    nome: "Amarelos",
    cores: [
      { nome: "Baunilha", hex: "#f6e7b4" },
      { nome: "Amarelo Casa", hex: "#ffd404" },
      { nome: "Mostarda", hex: "#d9a21b" },
      { nome: "Pêssego", hex: "#f4c29f" },
      { nome: "Laranja queimado", hex: "#d9772b" },
      { nome: "Terracota", hex: "#c46a45" },
    ],
  },
  {
    nome: "Rosas e vermelhos",
    cores: [
      { nome: "Rosé", hex: "#e9c3c0" },
      { nome: "Rosa antigo", hex: "#d1a09b" },
      { nome: "Coral", hex: "#e9765e" },
      { nome: "Vermelho", hex: "#c0302b" },
      { nome: "Vinho", hex: "#6e2632" },
      { nome: "Lavanda", hex: "#b9aacb" },
    ],
  },
  {
    nome: "Verdes",
    cores: [
      { nome: "Verde menta", hex: "#cbe3d2" },
      { nome: "Verde sálvia", hex: "#a3b59a" },
      { nome: "Oliva", hex: "#7c7f4f" },
      { nome: "Verde folha", hex: "#4e8a55" },
      { nome: "Verde musgo", hex: "#4b5a3a" },
      { nome: "Verde petróleo", hex: "#1f5c5a" },
    ],
  },
  {
    nome: "Azuis",
    cores: [
      { nome: "Azul bebê", hex: "#cfe0ee" },
      { nome: "Azul céu", hex: "#8ec1e3" },
      { nome: "Azul sereno", hex: "#6f94b5" },
      { nome: "Azul royal", hex: "#2c55a0" },
      { nome: "Azul petróleo", hex: "#1e4e63" },
      { nome: "Azul marinho", hex: "#23324f" },
    ],
  },
];

const INICIAL = FAMILIAS[2].cores[2];

export function Cores() {
  const id = useId();
  const [familia, setFamilia] = useState(2);
  const [cor, setCor] = useState<Cor>(INICIAL);

  const escolher = (c: Cor) => {
    setCor(c);
    rastrear("escolher_cor", { cor: c.nome });
  };

  return (
    <section id="fabrica-de-cores" aria-labelledby="cores-titulo" className="bg-carvao text-giz">
      <div className="contorno py-16 sm:py-24">
        <div className="largura">
          {/* o número em destaque e a foto das máquinas */}
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
            <div className="revela">
              <p className="rotulo text-giz/80">Fábrica de Cores</p>
              <h2 id="cores-titulo" className="mt-4">
                <span className="titulo block bg-[linear-gradient(100deg,#e63946_0%,#f4a261_22%,#ffd404_40%,#8ac926_58%,#2a9d8f_72%,#1d70b8_86%,#6a4c93_100%)] bg-clip-text text-[clamp(5.5rem,19vw,11.5rem)] leading-[0.82] text-transparent">
                  2.000
                </span>
                <span className="titulo mt-3 block text-[clamp(2rem,5vw,3.4rem)]">cores feitas na hora</span>
              </h2>
              <p className="texto-apoio mt-5 max-w-[38ch] text-giz/80">
                Escolha o tom, traga a amostra ou mande a foto. A máquina tinge na sua frente.
              </p>
            </div>
            <figure className="revela overflow-hidden rounded-3xl">
              <img
                src="/img/fundos/fabrica-cores-960.webp"
                srcSet="/img/fundos/fabrica-cores-960.webp 960w, /img/fundos/fabrica-cores-1600.webp 1600w"
                sizes="(min-width: 1024px) 45vw, 100vw"
                width={960}
                height={540}
                loading="lazy"
                decoding="async"
                alt="Máquinas tintométricas da Fábrica de Cores diante de uma parede com faixas coloridas"
                className="aspect-[16/10] w-full object-cover"
              />
            </figure>
          </div>

          {/* provador de cor */}
          <div className="revela mt-12 grid overflow-hidden rounded-3xl bg-grafite lg:grid-cols-[1.25fr_1fr]">
            <div className="relative">
              <Sala cor={cor.hex} nome={cor.nome} />
              <span className="absolute top-3 left-3 rounded-full bg-carvao/80 px-3 py-1.5 text-xs font-semibold backdrop-blur">
                Sala de exemplo
              </span>
            </div>
            <div className="flex flex-col gap-5 p-5 sm:p-7">
              <div>
                <p className="text-xs font-bold tracking-[0.12em] text-giz/60 uppercase">Sua cor</p>
                <p className="mt-1 flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="size-9 flex-none rounded-full ring-2 ring-giz/30"
                    style={{ background: cor.hex }}
                  />
                  <span className="titulo text-[1.9rem]">{cor.nome}</span>
                  <span className="text-sm text-giz/60 tabular-nums">{cor.hex.toUpperCase()}</span>
                </p>
              </div>

              <div role="tablist" aria-label="Famílias de cor" className="rolagem-x -mx-1 flex gap-1.5 px-1">
                {FAMILIAS.map((f, i) => (
                  <button
                    key={f.nome}
                    type="button"
                    role="tab"
                    aria-selected={familia === i}
                    aria-controls={`${id}-cores`}
                    onClick={() => setFamilia(i)}
                    className="chip-vidro min-h-9 px-3 text-[0.8125rem] aria-selected:bg-[linear-gradient(180deg,rgb(255_228_92/0.95),rgb(255_204_0/0.88))] aria-selected:text-carvao"
                  >
                    {f.nome}
                  </button>
                ))}
              </div>

              <div
                id={`${id}-cores`}
                role="tabpanel"
                className="grid grid-cols-6 gap-2 sm:grid-cols-9 lg:grid-cols-6"
              >
                {FAMILIAS[familia].cores.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => escolher(c)}
                    aria-pressed={cor.hex === c.hex}
                    aria-label={c.nome}
                    title={c.nome}
                    className={cn(
                      "aspect-square rounded-xl ring-1 ring-giz/15 transition-transform hover:scale-105",
                      cor.hex === c.hex && "ring-3 ring-amarelo ring-offset-2 ring-offset-grafite",
                    )}
                    style={{ background: c.hex }}
                  />
                ))}
              </div>

              <label className="flex cursor-pointer items-center gap-3 text-sm text-giz/80">
                <input
                  type="color"
                  value={cor.hex}
                  onChange={(e) => escolher({ nome: "Cor personalizada", hex: e.target.value })}
                  className="size-10 flex-none cursor-pointer rounded-lg border-0 bg-transparent p-0"
                />
                Não achou? Escolha qualquer outra cor.
              </label>

              <button
                type="button"
                onClick={() => abrirWhatsApp(MENSAGEM.cor(cor.nome, cor.hex), "fabrica_cores")}
                className="botao botao-amarelo mt-auto"
              >
                <IconeWhatsApp tamanho={20} />
                Quero essa cor
              </button>
            </div>
          </div>

          {/*
            material de pintura: a foto vermelha das latas aparece inteira, sem corte. No computador a
            caixa tem a mesma proporção da foto (1877×838) e o texto fica por cima, à esquerda; no
            celular a foto vem inteira em cima e o texto embaixo, para não cobrir as latas.
          */}
          <div className="revela relative isolate mt-5 overflow-hidden rounded-3xl bg-preto md:aspect-[1877/838]">
            <img
              src="/img/fundos/thinner-960.webp"
              srcSet="/img/fundos/thinner-960.webp 960w, /img/fundos/thinner-1600.webp 1600w"
              sizes="(min-width: 1312px) 82rem, 100vw"
              width={1877}
              height={838}
              loading="lazy"
              decoding="async"
              alt="Três latas vermelhas de thinner de 5 litros na prateleira"
              className="block aspect-[1877/838] w-full object-cover md:absolute md:inset-0 md:-z-10 md:size-full"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-10 hidden md:block md:bg-[linear-gradient(to_right,rgb(16_16_17/0.9)_28%,rgb(16_16_17/0.55)_46%,transparent_64%)]"
            />
            <div className="flex flex-col gap-4 p-6 sm:p-8 md:absolute md:inset-y-0 md:left-0 md:max-w-[27rem] md:justify-center md:gap-5 md:p-10">
              <h3 className="titulo text-[clamp(1.9rem,4.4vw,3rem)]">Tudo para a pintura</h3>
              <p className="text-giz/80">Tintas, massas, rolos, pincéis e solventes no mesmo lugar.</p>
              <button
                type="button"
                onClick={() => abrirWhatsApp(MENSAGEM.pintura, "material_pintura")}
                className="botao botao-amarelo self-start"
              >
                <IconeWhatsApp tamanho={20} />
                Orçar material de pintura
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
