# Arte em SVG

Fonte dos PNGs que foram desenhados em SVG: uma cliente (Letícia), as portas industrial e indiana,
a tapeçaria do elefante, o espelho de gala e o relógio de sol. O resto da arte veio do Codex e só
existe em PNG.

```
draw/   código que desenha: people/<chave>.mjs, doors.mjs, stoves.mjs, stoves-top.mjs e wall.mjs
svg/    um SVG por imagem, com o mesmo caminho do PNG em public/sprites/
```

`draw/` gera `svg/`, e `svg/` gera `public/sprites/`. O jogo só lê os PNGs.

| Quero | Faça |
|---|---|
| Mudar cor, roupa ou cabelo em todas as poses | Edite `draw/people/<chave>.mjs` e rode `npm run art:draw -- <chave>` |
| Mudar uma porta ou enfeite | Edite `draw/doors.mjs` ou `draw/wall.mjs` e rode `npm run art:draw -- <arquivo>` |
| Retocar um SVG à mão | Edite em `svg/` e rode `npm run art:png -- <arquivo>` |

- `art:draw` **reescreve os SVGs** do que foi pedido: um retoque feito à mão se perde.
- Os dois comandos reescrevem os PNGs. Se um deles já foi trocado pela arte do Codex, não rode para ele:
  Bianca, Renata, Malu, Farid, Zuleide, Breno, Otávio, Wesley, Ivo
  e todos os fogões já foram, e os SVGs deles ficam só como histórico.
- `npm run art:draw`, sem nome, lista o que existe.
- Mudou o visual de alguém? Atualize [docs/characters.md](../docs/characters.md).
