# Notas da próxima versão

Um arquivo por mudança que o jogador vai perceber, escrito junto com a mudança. A skill
`commit-releases` junta tudo em uma versão (`src/modules/catalog/content/releases.ts`), apaga os arquivos
usados e o jogo mostra o modal "O que mudou" a quem ainda não viu.

## Quando escrever

- **Sim:** prato, móvel ou missão nova; mecânica nova ou que mudou; balanceamento que muda como se joga; tela
  que ficou bem diferente; correção de um erro que atrapalhava.
- **Não:** refatoração, desempenho, ajuste de texto ou de ícone, número que ninguém vai notar.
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

- `kind`: `new` (Novidades), `balance` (Balanceamento) ou `improvement` (Melhorias).
- `items` (opcional): chaves de pratos, móveis, pisos, paredes ou portas do catálogo. O modal mostra a arte, o nome e, se o jogador
  ainda não chegou lá, o nível. Até 3 cabem em uma linha no celular.
- Título com até 50 letras e texto com até 240, sem Markdown: uma ou duas frases.
- Fale com o jogador, em pt-BR, com as palavras que ele vê na tela: o que mudou e o que ele ganha ou precisa
  fazer. Em mudança de número, diga o antes e o depois quando ajudar. O motivo fica em `docs/decisions/`.
