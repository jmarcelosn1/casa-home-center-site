import { type FormEvent, useId, useState } from "react";
import { CATEGORIAS } from "@/data/categorias";
import { LOJAS } from "@/data/lojas";
import { whatsapp } from "@/lib/contato";
import { origemDaVisita, rastrear } from "@/lib/rastreio";
import { IconeCheck, IconeWhatsApp } from "./Icones";

/*
  Captação de orçamento. Ao enviar:
    1. abre o WhatsApp da loja com o pedido já escrito (funciona sem nenhuma configuração);
    2. se VITE_LEADS_WEBHOOK existir, manda os mesmos dados em JSON para lá (planilha, CRM, n8n,
       Make, Zapier...), junto com a origem da visita (utm_*) para medir as campanhas;
    3. registra "gerar_lead" no Analytics e "Lead" no Pixel, se estiverem ligados.
  Nada fica guardado no navegador nem no site.
*/
const WEBHOOK = import.meta.env.VITE_LEADS_WEBHOOK as string | undefined;

type Campos = { nome: string; zap: string; cidade: string; interesse: string; projeto: string };
const VAZIO: Campos = { nome: "", zap: "", cidade: "", interesse: "", projeto: "" };

/** (98) 98120-0074 enquanto digita. */
function mascara(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function valida(c: Campos, aceite: boolean) {
  const e: Partial<Record<keyof Campos | "aceite", string>> = {};
  if (c.nome.trim().split(/\s+/).length < 2) e.nome = "Escreva nome e sobrenome.";
  if (c.zap.replace(/\D/g, "").length < 10) e.zap = "Confira o número com DDD.";
  if (!c.cidade) e.cidade = "Escolha a cidade.";
  if (!c.interesse) e.interesse = "Escolha o que está procurando.";
  if (!aceite) e.aceite = "Precisamos da sua autorização para responder.";
  return e;
}

export function Orcamento() {
  const id = useId();
  const [c, setC] = useState<Campos>(VAZIO);
  const [aceite, setAceite] = useState(false);
  const [erros, setErros] = useState<ReturnType<typeof valida>>({});
  const [enviado, setEnviado] = useState<string | null>(null);
  const muda = (k: keyof Campos) => (e: { target: { value: string } }) => {
    const valor = k === "zap" ? mascara(e.target.value) : e.target.value;
    setC((x) => ({ ...x, [k]: valor }));
    if (erros[k]) setErros((x) => ({ ...x, [k]: undefined }));
  };

  const enviar = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const form = ev.currentTarget;
    // campo invisível: quem preenche é robô
    if ((form.elements.namedItem("empresa") as HTMLInputElement | null)?.value) return;
    const e = valida(c, aceite);
    setErros(e);
    if (Object.keys(e).length) {
      const primeiro = Object.keys(e)[0];
      form.querySelector<HTMLElement>(`[name="${primeiro}"]`)?.focus();
      return;
    }
    const texto = [
      "Olá, Casa Home Center! Quero um orçamento.",
      `Nome: ${c.nome.trim()}`,
      `Cidade: ${c.cidade}`,
      `Procuro: ${c.interesse}`,
      c.projeto.trim() ? `Projeto: ${c.projeto.trim()}` : null,
      "(enviado pelo site)",
    ]
      .filter(Boolean)
      .join("\n");
    const link = whatsapp(texto);
    // abre dentro do clique, senão o navegador trata como pop-up
    window.open(link, "_blank", "noopener");
    rastrear("gerar_lead", { cidade: c.cidade, interesse: c.interesse });
    if (WEBHOOK) {
      fetch(WEBHOOK, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          ...c,
          zap: c.zap.replace(/\D/g, ""),
          consentimento: true,
          pagina: window.location.href,
          enviadoEm: new Date().toISOString(),
          origem: origemDaVisita(),
        }),
      }).catch(() => {
        // o WhatsApp já abriu; a planilha perde só este registro
      });
    }
    setEnviado(link);
  };

  const erro = (k: keyof typeof erros) =>
    erros[k] ? (
      <span id={`${id}-${k}-erro`} className="mt-1 block text-sm font-medium text-alerta">
        {erros[k]}
      </span>
    ) : null;
  const rotulo = "mb-1.5 block text-sm font-semibold";

  return (
    <section id="contato" aria-labelledby="contato-titulo" className="bg-carvao">
      <div className="contorno py-16 sm:py-24">
        <div className="largura grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <div className="revela text-giz lg:pt-6">
            <p className="rotulo text-giz/80">Orçamento</p>
            <h2 id="contato-titulo" className="titulo titulo-secao mt-3 max-w-[13ch]">
              Está construindo ou reformando? Nós podemos ajudar!
            </h2>
            <p className="texto-apoio mt-5 max-w-[40ch] text-giz/75">
              Preencha e um vendedor responde pelo WhatsApp.
            </p>
          </div>

          <div className="revela rounded-2xl bg-cimento p-5 shadow-2xl sm:p-8">
            {enviado ? (
              <div className="flex min-h-[26rem] flex-col items-start justify-center" aria-live="polite">
                <span className="grid size-14 place-items-center rounded-full bg-amarelo">
                  <IconeCheck tamanho={28} />
                </span>
                <p className="titulo mt-5 text-3xl">Pedido pronto, {c.nome.trim().split(" ")[0]}!</p>
                <p className="mt-3 max-w-[38ch] text-mudo">
                  Abrimos o WhatsApp da Casa Home Center com o seu pedido escrito. É só tocar em enviar.
                </p>
                <a href={enviado} target="_blank" rel="noopener" className="botao botao-zap mt-6">
                  <IconeWhatsApp tamanho={20} />
                  Não abriu? Toque aqui
                </a>
                <button
                  type="button"
                  className="mt-4 text-sm font-semibold underline underline-offset-4"
                  onClick={() => {
                    setEnviado(null);
                    setC(VAZIO);
                    setAceite(false);
                  }}
                >
                  Fazer outro pedido
                </button>
              </div>
            ) : (
              <form noValidate onSubmit={enviar} className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor={`${id}-nome`} className={rotulo}>
                    Nome completo
                  </label>
                  <input
                    id={`${id}-nome`}
                    name="nome"
                    className="campo"
                    autoComplete="name"
                    value={c.nome}
                    onChange={muda("nome")}
                    aria-invalid={!!erros.nome}
                    aria-describedby={erros.nome ? `${id}-nome-erro` : undefined}
                  />
                  {erro("nome")}
                </div>
                <div>
                  <label htmlFor={`${id}-zap`} className={rotulo}>
                    WhatsApp
                  </label>
                  <input
                    id={`${id}-zap`}
                    name="zap"
                    className="campo"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="(98) 90000-0000"
                    value={c.zap}
                    onChange={muda("zap")}
                    aria-invalid={!!erros.zap}
                    aria-describedby={erros.zap ? `${id}-zap-erro` : undefined}
                  />
                  {erro("zap")}
                </div>
                <div>
                  <label htmlFor={`${id}-cidade`} className={rotulo}>
                    Cidade
                  </label>
                  <select
                    id={`${id}-cidade`}
                    name="cidade"
                    className="campo"
                    value={c.cidade}
                    onChange={muda("cidade")}
                    aria-invalid={!!erros.cidade}
                    aria-describedby={erros.cidade ? `${id}-cidade-erro` : undefined}
                  >
                    <option value="">Escolha</option>
                    {LOJAS.map((l) => (
                      <option key={l.id}>{l.cidade}</option>
                    ))}
                    <option>Outra cidade</option>
                  </select>
                  {erro("cidade")}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={`${id}-interesse`} className={rotulo}>
                    O que está procurando?
                  </label>
                  <select
                    id={`${id}-interesse`}
                    name="interesse"
                    className="campo"
                    value={c.interesse}
                    onChange={muda("interesse")}
                    aria-invalid={!!erros.interesse}
                    aria-describedby={erros.interesse ? `${id}-interesse-erro` : undefined}
                  >
                    <option value="">Escolha</option>
                    {CATEGORIAS.map((cat) => (
                      <option key={cat.id}>{cat.nome}</option>
                    ))}
                    <option>Vários itens / obra completa</option>
                  </select>
                  {erro("interesse")}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={`${id}-projeto`} className={rotulo}>
                    Qual é o seu projeto? <span className="font-normal text-mudo">(opcional)</span>
                  </label>
                  <textarea
                    id={`${id}-projeto`}
                    name="projeto"
                    className="campo min-h-28 resize-y"
                    placeholder="Ex.: reformar o banheiro de 4 m², trocar piso e louças"
                    maxLength={600}
                    value={c.projeto}
                    onChange={muda("projeto")}
                  />
                </div>
                {/* armadilha para robôs: fora da tela e fora do Tab */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
                  <label>
                    Empresa
                    <input name="empresa" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>
                <div className="sm:col-span-2">
                  <label className="flex cursor-pointer items-start gap-3 text-sm leading-snug text-mudo">
                    <input
                      type="checkbox"
                      name="aceite"
                      checked={aceite}
                      onChange={(e) => {
                        setAceite(e.target.checked);
                        if (erros.aceite) setErros((x) => ({ ...x, aceite: undefined }));
                      }}
                      className="mt-0.5 size-5 flex-none accent-carvao"
                      aria-invalid={!!erros.aceite}
                      aria-describedby={erros.aceite ? `${id}-aceite-erro` : undefined}
                    />
                    <span>
                      Autorizo a Casa Home Center a falar comigo pelo WhatsApp sobre este orçamento. Meus
                      dados não são vendidos nem repassados.{" "}
                      <a
                        href="/privacidade.html"
                        className="font-semibold text-texto underline underline-offset-2"
                      >
                        Política de privacidade
                      </a>
                    </span>
                  </label>
                  {erro("aceite")}
                </div>
                <button type="submit" className="botao botao-amarelo mt-1 w-full sm:col-span-2">
                  <IconeWhatsApp tamanho={20} />
                  Solicitar orçamento
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
