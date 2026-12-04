import { useEffect, useRef, useState } from "react";
import { rastrear } from "@/lib/rastreio";
import { cn } from "@/lib/utils";
import { IconeMicrofone } from "./Icones";

/*
  Busca falando: o microfone dentro da barra do início usa o reconhecimento de voz do próprio
  navegador (Chrome, Edge, Safari e Samsung Internet, em português do Brasil). Enquanto a pessoa fala,
  o texto aparece na barra; quando ela para, a busca roda sozinha. Onde o navegador não reconhece
  voz (Firefox, por exemplo), o botão não aparece.
*/
type Resultado = { isFinal: boolean; 0: { transcript: string } };
type Reconhecedor = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<Resultado> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function reconhecedor() {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as {
    SpeechRecognition?: new () => Reconhecedor;
    webkitSpeechRecognition?: new () => Reconhecedor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

const ERROS: Record<string, string> = {
  "not-allowed": "Libere o microfone no navegador para buscar falando.",
  "service-not-allowed": "Libere o microfone no navegador para buscar falando.",
  "no-speech": "Não ouvi nada. Toque e fale de novo.",
  "audio-capture": "Nenhum microfone encontrado.",
  network: "Sem internet para reconhecer a voz.",
};

type Props = {
  /** Texto enquanto a pessoa fala. */
  onParcial: (texto: string) => void;
  /** Texto final, quando ela para de falar. */
  onFinal: (texto: string) => void;
  onOuvindo?: (ouvindo: boolean) => void;
};

export function BotaoVoz({ onParcial, onFinal, onOuvindo }: Props) {
  const [tem, setTem] = useState(false);
  const [ouvindo, setOuvindo] = useState(false);
  const [aviso, setAviso] = useState("");
  const atual = useRef<Reconhecedor | null>(null);

  // só depois de montar: a página pré-renderizada não sabe qual é o navegador
  useEffect(() => setTem(!!reconhecedor()), []);
  useEffect(() => () => atual.current?.abort(), []);
  useEffect(() => onOuvindo?.(ouvindo), [ouvindo, onOuvindo]);
  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(""), 4000);
    return () => window.clearTimeout(t);
  }, [aviso]);

  if (!tem) return null;

  const alternar = () => {
    if (atual.current) {
      atual.current.stop();
      return;
    }
    const Classe = reconhecedor();
    if (!Classe) return;
    const r = new Classe();
    r.lang = "pt-BR";
    r.interimResults = true;
    r.continuous = false;
    r.maxAlternatives = 1;
    let final = "";
    r.onresult = (e) => {
      let parcial = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const trecho = e.results[i][0].transcript;
        if (e.results[i].isFinal) final += trecho;
        else parcial += trecho;
      }
      onParcial(`${final}${parcial}`.trim());
    };
    r.onerror = (e) => {
      if (e.error !== "aborted") setAviso(ERROS[e.error] ?? "Não deu para ouvir. Tente de novo.");
    };
    r.onend = () => {
      atual.current = null;
      setOuvindo(false);
      const texto = final.trim();
      if (texto) {
        rastrear("busca_voz", { termo: texto });
        onFinal(texto);
      }
    };
    atual.current = r;
    setAviso("");
    setOuvindo(true);
    try {
      r.start();
    } catch {
      atual.current = null;
      setOuvindo(false);
    }
  };

  return (
    <span className="relative flex h-full flex-none">
      <button
        type="button"
        onClick={alternar}
        aria-pressed={ouvindo}
        aria-label={ouvindo ? "Parar de ouvir" : "Buscar falando"}
        title={ouvindo ? "Parar de ouvir" : "Buscar falando"}
        className={cn(
          "relative grid aspect-square h-full place-items-center rounded-[12px] transition-colors",
          ouvindo ? "bg-[#e63946] text-giz" : "text-mudo hover:bg-cimento hover:text-carvao",
        )}
      >
        {ouvindo ? (
          <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-[12px] bg-[#e63946]/50" />
        ) : null}
        <IconeMicrofone tamanho={22} className="relative" />
      </button>
      <span
        role="status"
        className={cn(
          "pointer-events-none absolute right-0 bottom-[calc(100%+12px)] w-max max-w-[16rem] rounded-xl bg-carvao px-3 py-2 text-left text-[0.8125rem] leading-snug font-semibold text-giz shadow-lg transition-opacity",
          ouvindo || aviso ? "opacity-100" : "opacity-0",
        )}
      >
        {ouvindo ? "Pode falar: “porcelanato”, “tinta azul”…" : aviso}
      </span>
    </span>
  );
}
