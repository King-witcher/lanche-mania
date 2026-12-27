# Originais da arte

`sprites/` tem o PNG original de cada imagem da cena. O jogo só lê a versão WebP em `public/sprites/`, umas 5 vezes mais leve:
**mudou ou criou um PNG, rode `npm run art:webp`** (converte só o que mudou).

## Arte em SVG

Parte dos PNGs foi desenhada em SVG. Dos que estão no jogo, saem daqui a porta industrial, os pisos
geométricos (`floors.mjs`) e os papéis de parede geométricos (`wallpapers.mjs`). As outras cores da cadeira estofada, da de plástico, da cadeira e da mesa de madeira, de três paredes e do mármore xadrez saem de `recolor.mjs`, a partir do PNG do Codex.
O resto da arte veio do Codex e só existe em PNG.

```
draw/   código que desenha: people/<chave>.mjs, doors.mjs, stoves.mjs, stoves-top.mjs, wall.mjs, floors.mjs e wallpapers.mjs
        (repeat.mjs: o que os dois últimos têm em comum)
svg/    um SVG por imagem, com o mesmo caminho do PNG em sprites/
```

`source/` guarda o PNG que serve de ponto de partida para `recolor.mjs` e que o jogo não usa mais.
`draw/` gera `svg/`, `svg/` gera `sprites/`, e `sprites/` gera `public/sprites/`.

| Quero | Faça |
|---|---|
| Mudar cor, roupa ou cabelo em todas as poses | Edite `draw/people/<chave>.mjs` e rode `npm run art:draw -- <chave>` |
| Mudar a porta industrial | Edite `draw/doors.mjs` e rode `npm run art:draw -- <arquivo>` |
| Mudar um piso ou papel de parede, ou criar uma cor dele | Edite `draw/floors.mjs` ou `draw/wallpapers.mjs` e rode `npm run art:draw -- piso_colmeia_azul` |
| Outra cor de um PNG sem SVG | Acrescente em `recolor.mjs` e rode `node art/recolor.mjs <pasta de saída> <arquivo>` |
| Retocar um SVG à mão | Edite em `svg/` e rode `npm run art:png -- <arquivo>` |

- `art:draw` **reescreve os SVGs** do que foi pedido: um retoque feito à mão se perde.
- Os dois comandos reescrevem os PNGs e os WebPs deles. Se um deles já foi trocado pela arte do Codex, não rode para ele:
  Bianca, Letícia, Renata, Malu, Farid, Zuleide, Breno, Otávio, Wesley, Ivo,
  a porta indiana e todos os fogões e enfeites de parede já foram, e os SVGs deles ficam só como histórico.
- `npm run art:draw`, sem nome, lista o que existe.
- As fotos da galeria de Coleções (`public/sprites/lines/`) são montadas com os PNGs de `sprites/`: mudou uma peça que aparece
  nelas, ou criou uma coleção? Acerte `line-photos.mjs` e rode `node art/line-photos.mjs <coleção>`.
- O ícone da aba e do celular (`src/app/favicon.ico`, `icon.png`, `apple-icon.png`) é o café do cardápio em um azulejo: `node art/app-icon.mjs`.
- Mudou o visual de alguém? Atualize [docs/characters.md](../docs/characters.md).
