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
```

## Como é feito

- Vite + React + TypeScript + Tailwind 4, na estrutura do shadcn (`components.json`, `src/components/ui`).
- O build pré-renderiza o HTML (`tools/prerender.mjs`): o texto aparece antes do JavaScript. A política de
  segurança (CSP) entra só no build (`vite.config.ts`); libera o CDN do Unsplash para as fotos genéricas e
  Google/Meta/webhook só se estiverem no `.env`.
- **Início** (`src/components/ui/halftone-flow-hero.tsx`): o HalftoneFlowHero adaptado, com o vídeo da loja em
  retícula nas cores originais (o passeio por dentro roda 1,35× mais devagar, `LENTO` em `tools/build-video.mjs`).
- **Busca com as categorias dentro** (`src/components/Explorar.tsx`): as nove categorias ficam logo abaixo da
  barra. Tocar numa abre as subcategorias com foto; digitar procura nelas. Cada cartão abre o WhatsApp pedindo
  orçamento daquele item. Categorias, subcategorias, fotos e palavras da busca: `src/data/categorias.ts`.
- **Fotos das subcategorias**: as da loja (vasos, torneiras, pendentes, piscina) saem de `fontes/fotos/` pelo
  `npm run images`; as outras são genéricas do Unsplash (licença livre), servidas pelo CDN deles. Para trocar
  por foto da loja, mude `{ unsplash }` para `{ local }` e ponha o recorte em `tools/build-images.mjs`.
- **Fábrica de Cores** (`src/components/Cores.tsx`): "2.000 cores" em destaque, a foto das máquinas, um
  provador de cor (a parede de uma sala desenhada em SVG muda com a cor escolhida, `Sala.tsx`) e a foto
  vermelha do thinner chamando para o material de pintura.
- **Vidro**: a barra de busca e todos os botões são de vidro em CSS (`backdrop-filter` com brilho na borda).
  O pacote `expo-glass-effect` não foi instalado: ele só funciona em app React Native no iOS; num site não
  desenha nada.
- **Banner depois do início** (`src/components/Banner.tsx`): aparece quando existir
  `fontes/fotos/banner.png` (ou .jpg/.webp) e rodar `npm run images`.
- **Lojas** (`src/data/lojas.ts`): Itapecuru-Mirim com um quadro do vídeo de entrada; Miranda do Norte com a
  foto da fachada. "Sobre nós" fica na mesma seção.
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
