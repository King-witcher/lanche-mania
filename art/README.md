# Arte em SVG

Fonte dos PNGs que foram desenhados em SVG: 2 clientes (Letícia e Farid), as portas industrial e indiana,
a tapeçaria do elefante, o espelho de gala, o relógio de sol e 12 níveis de fogão (o 2 e o 3 do
simples, o 1 e o 3 dos outros). O resto da arte veio do Codex e só
existe em PNG.

```
draw/   código que desenha: people/<chave>.mjs, doors.mjs, stoves.mjs, stoves-top.mjs e wall.mjs
svg/    um SVG por imagem, com o mesmo caminho do PNG em public/sprites/
```

`draw/` gera `svg/`, e `svg/` gera `public/sprites/`. O jogo só lê os PNGs.

| Quero | Faça |
|---|---|
| Mudar cor, roupa ou cabelo em todas as poses | Edite `draw/people/<chave>.mjs` e rode `npm run art:draw -- <chave>` |
| Mudar uma porta, fogão ou enfeite | Edite `draw/doors.mjs`, `draw/stoves.mjs` ou `draw/wall.mjs` e rode `npm run art:draw -- <arquivo>` |
| Mudar o nível 3 de um fogão | Edite `draw/stoves-top.mjs`. O corpo é o PNG do nível 2, embutido no SVG: mudou o nível 2, rode o 3 de novo |
| Retocar um SVG à mão | Edite em `svg/` e rode `npm run art:png -- <arquivo>` |

- `art:draw` **reescreve os SVGs** do que foi pedido: um retoque feito à mão se perde.
- Os dois comandos reescrevem os PNGs. Se um deles já foi trocado pela arte do Codex, não rode para ele:
  Bianca, Renata, Malu, Zuleide, Breno, Otávio, Wesley e Ivo já foram, e os SVGs deles ficam só como histórico.
- `npm run art:draw`, sem nome, lista o que existe.
- Mudou o visual de alguém? Atualize [docs/characters.md](../docs/characters.md).
