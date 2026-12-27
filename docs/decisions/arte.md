# Decisões: Arte

[Índice de decisões](../decisions.md). Mais recente no topo.

## 2026-12-27 — O jogo lê WebP e só carrega o que está na sala

**Problema** (levantado pelo usuário): a imagem demorava a aparecer ao abrir o jogo. A cena esperava as 641 imagens do catálogo, 72 MB, e o
navegador conferia cada uma de novo a cada visita.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Formato no jogo | WebP com perda, qualidade 88 (`npm run art:webp`). Substitui o PNG de [SVG versionado como fonte](#2026-12-22--svg-versionado-como-fonte-o-jogo-continua-com-png) | 73 → 14 MB no total, sem diferença visível no zoom máximo |
| Originais | Os PNGs só mudaram de pasta, para `art/sprites/` | O git reaproveita o mesmo arquivo, e dá para converter de novo sem perder qualidade. `public/ui` continua em PNG: é pouco e a foto dos links lê dali |
| O que esperar para desenhar | Só o que está naquela lanchonete (`scene-art.ts`). Cada cliente traz as próprias imagens ao entrar | Baixar o resto em segundo plano, descartado: gastaria internet e memória do celular com o que talvez nunca apareça |
| Cache | Um dia sem perguntar, e mais uma semana usando a imagem antiga enquanto busca a nova | Cache eterno pediria nome novo a cada retoque |

## 2026-12-27 — Tudo que é caixa segue o ângulo exato da grade

**Problema** (levantado pelo usuário): balcões, fogões, mesas e móveis de 2 casas em fileira formavam uma escada, e prédios e carros pareciam
tortos na rua. O gerador desenha as arestas entre 0,47 e 0,65; a grade é 0,50. O degrau chegava a 4,7 px por emenda.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Correção | Endireitar a arte por cálculo, face por face, a partir do rascunho grande: 32 móveis (e as 4 cores da mesa quadrada), 12 prédios e 10 desenhos de carro | O desenho aprovado continua o mesmo, e o contorno, tão nítido quanto antes |
| Medida certa | Borda de trás do tampo, borda da frente e base, as três a 0,50. Só a base não basta | Os prédios já tinham a base endireitada, e o telhado seguia torto |
| Altura | O centro do tampo não muda de lugar | Pratos, balões e área de clique continuam valendo, sem mexer em `visual.height` |
| Esticar a projeção do mundo | Descartado | O erro muda de peça para peça: na melhor projeção, 24 dos 32 móveis ainda teriam degrau, e o que hoje está certo entortaria |
| Um valor de altura por imagem | Descartado | Achataria a peça em até 18%, e tampo e base nunca ficariam certos juntos |
| Refazer em SVG | Descartado | À mão, o balcão ficou bom, mas o fogão perdeu o charme; por programa, o contorno fica serrilhado |
| Cadeiras | Ficam como estão | O assento tem o mesmo erro, mas elas não encostam umas nas outras |

## 2026-12-24 — Mesa industrial apoiada no centro

**Problema** (levantado pelo usuário): a mesa industrial parecia simples para o preço e o nível dela.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Apoio | Uma coluna de ferro no centro, sobre uma base em cruz. Tampo, preço, nível e pontos não mudam | Ideia do usuário. Os quatro pés nos cantos, iguais aos da mesa de madeira do começo, descartados |
| Cadeira industrial | Fica a de sempre: não refazer | O usuário viu três versões (arco de ferro curvado, couro caramelo e oficina, com coluna de rosca e base em cruz) e não gostou de nenhuma |
| Foto da coleção | Refeita com a mesa nova (`art/line-photos.mjs`) | A loja tem que mostrar a peça que vende |

**Como:** em `asset-drafts/_ferramentas/`, `jobs-mesa-industrial.mjs` e `process-mesa-industrial.mjs`; imagens em `v51-mesa-industrial`.

## 2026-12-23 — Piso de padrão simples em SVG; cor nova por script

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Piso de padrão geométrico | Desenhado em SVG, por código, sem Codex (`art/draw/floors.mjs`) | Pedido do usuário. Forma reta sai perfeita, sem emenda, e cada cor nova é uma linha. Substitui, só para isso, [Imagens sempre pelo Codex](#2026-12-22--imagens-sempre-pelo-codex-referência-de-estilo) |
| Outra cor de uma peça pronta | `art/recolor.mjs` troca o matiz do PNG | Gerar de novo no Codex muda o desenho. Só serve quando a cor a trocar é longe das outras da peça (veludo e madeira) |
| Fonte | Todo SVG usado para gerar uma imagem é versionado em `art/`, mesmo o rascunho ainda sem PNG no jogo | Pedido do usuário: poder modificar e usar de novo |

## 2026-12-23 — Elenco definitivo: uma imagem aprovada antes das poses

**Problema** (levantado pelo usuário): a cota do Codex voltou, e era hora de trocar a arte provisória em SVG.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Processo | Uma imagem de frente por pessoa; só depois do "sim" do usuário saem as outras poses, com ela como referência | Pedido do usuário. Errar o visual custa 1 imagem, não 8 |
| Trocados | Bianca, Renata, Malu, Farid, Zuleide, Breno, Otávio, Wesley, Ivo e, por último, a Letícia | Aprovados pelo usuário |
| Pose parada | A redesenhada na folha de poses, não a imagem aprovada | A cabeça da aprovada tinha tamanho até 9% diferente: pulsaria a cada passo |
| Farid | Barba lisa, sem fios | Com fios virava ruído no tamanho do jogo, e destoava do Samir |
| Porta industrial | Fica a de SVG, agora definitiva: não refazer | O usuário viu a do Codex ao lado e preferiu a que já estava no jogo |
| Outras peças | Tapeçaria, espelho de gala, relógio de sol e porta indiana trocados pela arte do Codex | Aprovados pelo usuário |
| Letícia | Visual novo: estudante de Sistemas de Informação, com camiseta e calça pretas lisas, franja para o lado e corpo médio. Saem a jaqueta, a saia, as botas e o coração | Nova descrição do usuário. O cabelo longo quase preto e as pulseirinhas ficam |

**Como:** em `asset-drafts/_ferramentas/`, `jobs-elenco-padrao.mjs` (imagem única), `jobs-elenco-poses.mjs` e
`process-elenco-3.mjs`; imagens em `v19-elenco-definitivo`.

## 2026-12-22 — SVG versionado como fonte; o jogo continua com PNG

**Problema** (levantado pelo usuário): os SVGs dos 8 clientes e das 5 peças estavam fora do
git, e mudar um detalhe dependia de um arquivo que só existia em um computador.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Fonte | `art/svg/` guarda um SVG por PNG, e `art/draw/`, o código que os desenha (`npm run art:draw` e `art:png`) | Pedido do usuário. Mudar uma cor no código muda as 8 poses de uma vez |
| No jogo | Continuam os **PNGs** | Medido no Pixi, com essas 71 imagens: em um processador 4× mais lento, o SVG leva de 65 a 220 ms para carregar (PNG: 30 a 35 ms) e trava a página de 45 a 195 ms (PNG: nada). Depois de carregados são iguais, porque os dois viram a mesma textura |
| O que o SVG daria | Descartado: 1,8 MB a menos de download | É ~4% da arte (as outras 332 imagens são PNG), e cada personagem precisaria dizer qual formato usa |
| Bianca | Sem roxo: batom preto, blazer, correntes prateadas e polainas | Pedido do usuário |
| Letícia | Cabelo preto e roupa toda preta, no lugar da jaqueta rosa, da saia jeans e das botas brancas. O coração e as pulseirinhas seguem coloridos | Pedido do usuário. O que a separa da Bianca é o corte: casual, sem renda nem correntes |

## 2026-12-22 — Arte provisória em SVG enquanto o Codex está sem cota

**Problema** (levantado pelo usuário): com o Codex no limite de imagens, 8 clientes e 5 peças
prontos no código estavam parados, só à espera do desenho.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Quem desenha | O Claude, em SVG por código, **só nesta falta de cota** | Pedido do usuário. A regra continua: imagem nova sai do Codex |
| Estilo | O da arte aprovada: mesmo contorno, cores chapadas, um tom de sombra e luz de cima à esquerda | Precisa conviver com o elenco e os móveis do Codex na mesma cena |
| Onde entram | Direto no jogo, nos arquivos definitivos de `public/sprites/` | A troca só sobrescreve os PNGs, sem mexer em código nem em dados salvos |

**A refazer no Codex**, quando a cota voltar (jobs e preparo em `asset-drafts/_ferramentas/`):

- Nada: clientes, garçons e peças já foram resolvidos (ver Elenco definitivo, acima).

Os SVGs ficam guardados em `art/` mesmo depois da troca (ver a decisão acima).

## 2026-12-22 — Imagens sempre pelo Codex; referência de estilo

**Decisão** (pedida pelo usuário): toda imagem nova do jogo é gerada com o
Codex CLI, inclusive quando a necessidade aparece dentro de outra skill. O
passo a passo está na skill `generate-art`. A referência de gosto é o desenho
da Mini Fazenda: cartoon alegre de jogo social, formas gordinhas, contorno
grosso, cores vivas. Vale como traço geral; a regra 10 continua: os prompts
não citam nem anexam jogos existentes, e nada deles é refeito.

**Motivo:** objetos desenhados por código (as primeiras árvores do fundo
eram círculos num palito) destoam dos sprites e ficam pobres.

## 2026-12-22 — Arte: sprites cartoon chapado gerados com o Codex

**Decisão** (escolhida pelo usuário entre duas amostras): estilo "cartoon
chapado": contorno marrom-escuro grosso (#3b2414), 4–6 cores chapadas por
objeto, um tom de sombra, luz de cima à esquerda. Venceu a alternativa em
degradê e brilho inspirada em jogos sociais de navegador, que perdia
detalhe no tamanho do jogo. Os prompts descrevem só traços gerais do
estilo, nunca um jogo existente (regra 10).

**Como foi feito:** imagens geradas com a geração de imagem embutida do
Codex CLI, com fundo transparente. Móveis em isométrico 2:1 com um
**guia de projeção** anexado: wireframe da caixa ou, para cadeira de costas
e aquário, das partes (assento + encosto, armário + tanque). Mais uma peça
aprovada como referência de estilo; a versão de costas leva a de frente
como referência de design ("a mesma cadeira, girada"). Sem guia, o modelo
erra a perspectiva. Rascunhos em resolução cheia e scripts ficam em
`asset-drafts/` (fora do git).

**Formato no jogo** (`public/sprites/`): PNG a 6× a escala da cena
(nítido no zoom máximo 3× em tela 2×). A imagem de cada móvel tem a largura
exata da sua pegada e termina no canto da frente (peças menores que a casa
ficam centralizadas dentro dela), então a cena só posiciona, sem ajuste por
peça. Proporções, em px da cena: assento da cadeira ~18, tampo da mesa 32,
topo do encosto ~44, pessoa 64; mesa nova precisa ficar bem acima do assento. Rotação 90 espelha a arte de 0; 180/270 usam `back`
(cadeiras) espelhado. `visual.height` passou a medir o topo da arte
(área de clique, balões, prato na mesa). Personagens (12 clientes e o garçom)
têm frente/costas, espelhados para as 4 direções, com parado, 2 passos e
sentado; a passada intercala passo e parado. Todas as poses de uma vista
saem **numa única imagem**, para o personagem não mudar de uma pose para
outra, e são recortadas alinhadas pela cabeça. Sem sprite (ou se falhar ao carregar), a
cena volta ao placeholder por código.

**Alternativas descartadas:** SVG vetorizado: a arte é raster, vetorizar
perde qualidade e o Pixi rasteriza SVG de qualquer jeito; PNG a 6× cobre
o zoom. Desenhar à mão em SVG: acabamento muito abaixo do gerado.
