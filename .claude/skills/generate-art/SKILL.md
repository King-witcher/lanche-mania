---
name: generate-art
description: Gera imagens do jogo (sprites, texturas, cenário, ícones, molduras) com o Codex CLI no estilo cartoon chapado do Lanche Mania, e as prepara para o jogo. Use SEMPRE que precisar criar ou refazer uma imagem, inclusive no meio de outra skill (ex. catalog-content com um prato ou móvel novo), em vez de desenhar formas à mão por código.
---

# Gerar arte com o Codex

Imagem nova do jogo sai do **Codex CLI** (`codex exec`, ferramenta embutida
`image_gen`). Desenhar objeto com círculos e polígonos em código fica pobre:
código só para faixas, sombras, placeholders e **pisos de padrão geométrico**,
que saem em SVG de [art/draw/floors.mjs](../../../art/draw/floors.mjs). Histórico e motivos:
[docs/decisions/](../../../docs/decisions/) (`arte.md`, `interface.md` e `cena.md`).

## Estilo

- Referência de gosto do usuário: o desenho da **Mini Fazenda**, ou seja, o
  cartoon alegre dos jogos sociais de navegador: formas gordinhas, contorno
  grosso, cores vivas, isométrico.
- É inspiração de **traços gerais**. O jogo é original (regra 10 do
  [CLAUDE.md](../../../CLAUDE.md)): não cite a Mini Fazenda nem outro jogo no
  prompt, não anexe imagens deles e não refaça personagens, itens ou telas.
- Traços a descrever no prompt: contorno marrom-escuro uniforme (`#3b2414`),
  4–6 cores chapadas por objeto, um tom de sombra, luz de cima à esquerda,
  sem textura, degradê, texto ou sombra no chão, fundo transparente.
- Anexe sempre 1–2 peças já aprovadas de `asset-drafts/v1-lote/` (ou de
  `art/sprites/`) como referência de estilo: é o que mantém o conjunto coeso.

Parte dos PNGs veio de SVG, com a fonte em [art/](../../../art/README.md): para mudar um
detalhe deles, edite lá em vez de gerar de novo.

**Usou SVG? Versione a fonte**: o código em `art/draw/` e o SVG em `art/svg/`, nunca só em `asset-drafts/`.
Só outra cor de uma peça pronta: `art/recolor.mjs`, em vez de gerar de novo.

Personagem: parta do **Visual** e dos cuidados em
[docs/characters.md](../../../docs/characters.md), e atualize lá se o desenho mudar.

## Passos

1. **Jobs**: um JSON `[{ "name", "prompt", "images": ["/caminho/absoluto.png"] }]`,
   uma imagem por job. Textura que enche a imagem inteira (piso, parede): `"opaque": true`, senão a remoção do fundo come pedaços dela. Prompt em inglês: o objeto, a vista, o papel de cada
   anexo ("STYLE REFERENCE only, do not copy its object") e o estilo acima.
2. **Guia de projeção** para tudo que é caixa em isométrico (móvel, prédio),
   senão a perspectiva sai errada. Anexe como primeira imagem e diga
   "PROJECTION GUIDE ONLY":
   `node scripts/box-guide.mjs guia.png <largura> <fundura> <altura px> 1024 1024`
   (largura e fundura em casas da grade).
3. **Gerar** (~1 min por imagem, 6 em paralelo; pula as que já existem):
   `node scripts/gen.mjs jobs.json asset-drafts/<lote> <pasta temporária> 6`
4. **Conferir** numa folha de contato e abrir a imagem:
   `node scripts/contact.mjs folha.png 380 asset-drafts/<lote>/*.png`
   Ficou ruim? Apague a imagem, ajuste o prompt e rode de novo.
5. **Preparar** para o jogo com `readPng`, `trim`, `fit` e `writePng` de
   `scripts/png.mjs`: cortar a sobra e reduzir ao tamanho final.
   **Tudo que é caixa (móvel, prédio, carro) precisa das arestas a 0,50**: mesmo com guia o gerador erra, e em fileira vira escada.
   Meça com `node scripts/slopes.mjs [--wide] peça.png`: a borda de trás do tampo e a base, as duas. Só a base torta:
   `scripts/straighten.mjs`. Tampo torto também (o mais comum): `endireitar-moveis.mjs` ou `endireitar-rua.mjs`, em
   `asset-drafts/_ferramentas/`, que corrigem cada face a partir do rascunho grande; acrescente a peça na tabela do script.
6. **Converter**: o PNG pronto vai para `art/sprites/`, e `npm run art:webp` gera o WebP de `public/sprites/`, o único que o jogo lê.
   Scripts antigos de `_ferramentas/` ainda gravam em `public/sprites/`: troque o destino ao copiar.
7. **Ligar no código**, com o caminho `/sprites/….webp`, e ver na cena, na escala real.

| Destino | Escala | Ligação |
|---|---|---|
| `art/sprites/furniture`, `dishes` | 6× a cena | `visual.sprite` no catálogo |
| `art/sprites/actors/<chave>/<chave>_<pose>.png` | 6× | chave em `catalog/content/characters.ts`; poses em `play/ui/scene/actor-art.ts`; exemplo em `jobs-elenco.mjs` + `process-elenco.mjs` |
| `art/sprites/backdrop` | 3×, cores 50% clareadas | `play/ui/scene/backdrop/backdrop-art.ts` |
| `art/sprites/door` | 6×, vista de frente (a cena inclina) | `visual.sprite` em `catalog/content/doors.ts`; medidas em `play/ui/scene/door/door-shape.ts`; exemplo em `jobs-portas.mjs` + `process-portas.mjs` |
| `art/sprites/wall` | 6×, vista de frente (a cena inclina), cortada rente; 271 px por casa de parede, até 200 px (1 casa) ou 472 px (2 casas) de largura e 300 px de altura | `visual.sprite` em `catalog/content/furniture/wall-decor.ts`; `play/ui/scene/wall-plane.ts`; exemplo em `jobs-linhas.mjs` + `process-linhas.mjs` |
| `art/sprites/surfaces` | 512×512, vista reta, repete sem emenda | `visual.texture` em `PAINTS`; peça gerada e repetição montada em `jobs-luxo.mjs` + `process-luxo.mjs` |
| `public/ui` | conforme o uso | classes `gm-*` em `shared/theme/game-ui/` (ícones em `icons.css`) |

Os rascunhos em resolução cheia ficam em `asset-drafts/` (fora do git), com
os jobs e scripts de preparo de cada lote em `_ferramentas/`: copie o mais
parecido (`jobs-rua.mjs` + `process-rua.mjs` é o exemplo mais simples; `*-cidade.mjs`, o de prédios e carros).
