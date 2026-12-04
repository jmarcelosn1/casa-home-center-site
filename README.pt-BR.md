# Casa Home Center — site de apresentação

Site de uma página da Casa Home Center (Itapecuru-Mirim e Miranda do Norte, MA), feito para apresentar
a marca e a loja ao dono. Não mostra produtos, preços nem estoque: apresenta as nove categorias, a Fábrica
de Cores, as duas lojas e leva todo contato para o WhatsApp da loja, (98) 98120-0074, com a mensagem já
escrita.

## Comandos

```bash
npm install
npm run dev        # http://localhost:5197
npm run check      # lint + tipos + build com pré-render + procura de segredos
npm run security   # auditoria dos pacotes + procura de segredos
npm run preview    # serve o dist/ em http://localhost:4197
npm run images     # refaz public/img a partir de fontes/ (fora do git)
npm run video      # refaz o vídeo do início a partir de fontes/videos/ (precisa do ffmpeg)
npm run cores      # baixa de novo as paletas da Coral e da Iquine para src/data/cores-marcas.json
npm run historia   # refaz o logo lateral, a foto da Fábrica de Cores e as fotos da história (fontes/)
```

## Como é feito

- Vite + React + TypeScript + Tailwind 4, na estrutura do shadcn (`components.json`, `src/components/ui`).
- O build pré-renderiza o HTML (`tools/prerender.mjs`): o texto aparece antes do JavaScript. A política de
  segurança (CSP) entra só no build (`vite.config.ts`); libera o CDN do Unsplash para as fotos genéricas e
  Google/Meta/webhook só se estiverem no `.env`.
- **Início** (`src/components/ui/halftone-flow-hero.tsx`): o HalftoneFlowHero adaptado, com o vídeo da loja em
  retícula nas cores originais (o passeio por dentro roda 1,35× mais devagar, `LENTO` em `tools/build-video.mjs`).
- **Busca com as categorias dentro** (`src/components/Explorar.tsx`, regras em `src/lib/busca.ts`): as nove
  categorias ficam logo abaixo da barra. Tocar numa abre as subcategorias com foto; digitar procura nelas, nos
  pisos ("calacata", "madeira", "gaudi") e nas cores Coral e Iquine ("azul", "1597"). Produto abre o WhatsApp
  pedindo orçamento; piso e cor descem até o simulador e o provador já escolhidos (`src/lib/eventos.ts`).
  Categorias, subcategorias, fotos e palavras da busca: `src/data/categorias.ts`.
- **Busca falando** (`src/components/BotaoVoz.tsx`): o microfone na barra usa o reconhecimento de voz do
  navegador, em português; o texto aparece enquanto a pessoa fala e a busca roda quando ela para. Onde o
  navegador não tem isso (Firefox), o botão não aparece.
- **Fotos das subcategorias**: as da loja (vasos, torneiras, pendentes, piscina) saem de `fontes/fotos/` pelo
  `npm run images`; as outras são genéricas do Unsplash (licença livre), servidas pelo CDN deles. Para trocar
  por foto da loja, mude `{ unsplash }` para `{ local }` e ponha o recorte em `tools/build-images.mjs`.
- **Fábrica de Cores** (`src/components/Cores.tsx`): "+2.000 cores" em destaque, a foto das máquinas, um
  provador com as cores dos catálogos da Coral e da Iquine (as duas máquinas da loja), com nome e código,
  busca e famílias. A cor vai na parede do cômodo escolhido (sala, quarto, cozinha, banheiro ou muro), no
  mesmo ambiente do simulador de pisos; a pessoa junta até quatro numa paleta e manda pelo WhatsApp. Não há seletor de cor livre: a cor exata é conferida no leque, na loja. As cores
  saem de `src/data/cores-marcas.json` (`npm run cores`), carregado à parte depois da página.
- **Pisos** (`src/components/Pisos.tsx`, dados em `src/data/pisos.ts`): as linhas da Gaudi Porcelanato e da
  Cerâmica Almeida num simulador. Material, estilo (madeira, mármore, cimento, pedra, branco liso), tom com
  o nome do catálogo da Gaudi, onde vai usar (indica o acabamento e avisa quando escorrega), formato e área
  (calcula 10% de sobra e as peças). O ambiente (`Ambiente.tsx`, cômodos em `Cenas.tsx`) desenha o piso em
  perspectiva com textura gerada no navegador, sem foto das marcas: tom diferente em cada peça, rejunte com
  bisel, luz da janela e reflexo da parede e dos móveis conforme o acabamento. O botão manda tudo para o
  WhatsApp.
- **Fotos** (`.foto`, `.foto-veu` e `.legenda` em `src/index.css`): cor um pouco mais viva, zoom lento ao passar
  o mouse e legenda sobre um escurecido no pé da foto.
- **Vidro**: a barra de busca e todos os botões são de vidro em CSS (`backdrop-filter` com brilho na borda).
  O pacote `expo-glass-effect` não foi instalado: ele só funciona em app React Native no iOS; num site não
  desenha nada.
- **Banner depois do início** (`src/components/Banner.tsx`): aparece quando existir
  `fontes/fotos/banner.png` (ou .jpg/.webp) e rodar `npm run images`.
- **Nossa história** (`src/components/Historia.tsx`, textos em `src/data/historia.ts`): o "Sobre nós" do menu.
  O slogan como título, a linha do tempo de 1996 até hoje com as fotos que a loja mandou, a frase da loja num
  bilhete escrito à mão (`src/components/ui/handwritten-response.tsx`, letra Caveat do `@fontsource/caveat`,
  que começa a escrever quando aparece na tela), missão, visão e valores.
- **Lojas** (`src/data/lojas.ts`): Itapecuru-Mirim com a foto da fachada de 2024; Miranda do Norte com a foto
  da fachada.
- **Imagens mandadas depois** (`npm run historia`, `tools/build-historia.mjs`, fontes em `fontes/` fora do
  git): o logo lateral do cabeçalho, a foto da Fábrica de Cores com a placa da parede refeita com o logo
  certo (a montagem trazia o logo torto) e as fotos da linha do tempo.
- Letra Archivo (eixo de largura), cores do logo: amarelo `#ffd404` e carvão `#18181a`. Nenhuma foto se repete.

## Antes de publicar (o que a loja precisa mandar)

- **Endereço, bairro, CEP e horário** de cada loja em `src/data/lojas.ts`. Com o endereço preenchido, o cartão
  ganha o mapa embutido e a rota fica exata. Repetir os dados no JSON-LD do `index.html`.
- **Domínio**: pôr `canonical`, `og:url` e `og:image` com endereço completo no `index.html` e o `Sitemap:` no
  `public/robots.txt`.
- Conferir com a loja as subcategorias de cada categoria (`subs` em `src/data/categorias.ts`).
- O arquivo do banner (`fontes/fotos/banner.png`).
- Trocar as fotos genéricas por fotos da loja, quando houver.

## Integrações (prontas, desligadas)

Copie `.env.example` para `.env`, preencha e rode o build de novo:

- `VITE_GA_ID` — Google Analytics 4 (eventos: `clique_whatsapp`, `search`, `ver_categoria`, `generate_lead`).
- `VITE_META_PIXEL_ID` — Meta Pixel (`PageView`, `Contact`, `Search`, `ViewContent`, `Lead`).
- `VITE_LEADS_WEBHOOK` — recebe cada pedido de orçamento em JSON (planilha via Apps Script, n8n, Make,
  Zapier, CRM), com a origem da visita (`utm_*`, `gclid`, `fbclid`) para medir as campanhas.
- Instagram ao vivo: `src/components/Instagram.tsx` explica como trocar a grade fixa por um feed (o token
  fica no servidor, nunca no site).
