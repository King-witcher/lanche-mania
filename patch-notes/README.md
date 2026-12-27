# Notas da próxima versão

Um arquivo por novidade que empolga o jogador, escrito junto com a mudança. A skill
`commit-releases` junta tudo em uma versão (`src/modules/catalog/content/releases.ts`), apaga os arquivos
usados e o jogo mostra o modal "O que mudou" a quem ainda não viu.

## Quando escrever

- **Sim:** pratos e móveis novos, evento, personagem que passa a fazer algo novo, mecânica nova ou refeita, balanceamento
  que muda como se joga.
- **Não:** melhoria de tela ou de controle, arte redesenhada, correção de erro, ajuste de número: o jogador percebe
  jogando. Na dúvida, não escreva.
- Já existe uma nota sobre o mesmo assunto? Atualize essa: o jogador só quer saber como ficou.

## Formato

`patch-notes/<assunto-curto>.md`:

```markdown
---
kind: balance
items: [fogao_industrial, fogao_retro]
---

# Fogões melhores rendem bem mais

Todo modelo já cozinha em 10% menos tempo e rende 15% mais que o simples.
```

- `kind`: `new` (Novidades, inclusive mecânica refeita) ou `balance` (Balanceamento). `improvement` (Melhorias) só existe nas versões antigas.
- `items` (opcional): chaves de pratos, móveis, pisos, paredes, portas, temperos, poções ou melhorias de conforto do catálogo. O modal mostra a arte, o nome e, se o jogador
  ainda não chegou lá, o nível. Até 3 cabem em uma linha no celular.
- `pictures` (opcional): as mesmas chaves, só para ilustrar o texto, sem nome nem nível. `items` é para o que é novo no jogo; o resto vai aqui.
- `character` (opcional): chave de um cliente do elenco. A figura dele aparece embaixo do texto, sem o nome.
- `icon` (opcional): classe `gm-icon-*` de `src/shared/theme/game-ui/icons.css`, para a nota que não tem nada do catálogo para mostrar (`gm-icon-scratch-card`).
- Título com até 50 letras, sem Markdown. Texto de uma ou duas frases curtas, com até 120 letras: desperte a vontade de
  experimentar. Regra, limite e passo a passo o jogo já explica na hora (o teste aceita até 240 por causa das versões antigas).
- Fale com o jogador, em pt-BR, com as palavras que ele vê na tela: o que mudou e o que ele ganha ou precisa
  fazer. Em mudança de número, diga o antes e o depois quando ajudar. O motivo fica em `docs/decisions/`.
