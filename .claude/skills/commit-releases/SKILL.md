---
name: commit-releases
description: Fecha uma versão do jogo. Junta as notas de patch-notes/*.md em uma entrada de src/modules/catalog/content/releases.ts (o modal "O que mudou"), e apaga as notas usadas. Não faz commit: isso é do usuário. Use só quando o usuário pedir para lançar, fechar ou publicar uma versão, um release ou os patch notes. Para anotar uma mudança isolada, basta criar o arquivo em patch-notes/.
---

# Fechar uma versão

Formato e tom das notas: [patch-notes/README.md](../../../patch-notes/README.md). Tipos:
`src/modules/catalog/release-types.ts`.

## 1. Juntar

- [ ] **Nunca faça commit nem push**, mesmo com o nome desta skill: o usuário revisa e commita. Só com pedido explícito.
- [ ] Entram as notas de `patch-notes/` (menos o README), commitadas ou não. Outros agentes usam a mesma pasta: se a
      mudança de uma nota ainda está sendo feita, deixe a nota lá e avise.
- [ ] Nenhuma nota pronta: pare e avise. A versão do topo de `releases.ts` ainda não foi commitada: pergunte se é para
      acrescentar nela ou abrir outra.
- [ ] Procure o que ficou sem nota: `git status`, `git log` desde o último commit de `releases.ts` e o topo da linha do tempo de
      [docs/decisions.md](../../../docs/decisions.md). Escreva a que faltar e diga ao usuário quais acrescentou. Só novidade que empolga: melhoria de tela, arte
      redesenhada e correção ficam de fora, mesmo que haja nota.
- [ ] Confira cada nota com o código atual: número, nome na tela, chave em `items`. A mudança pode ter sido revista depois.

## 2. Escrever

- [ ] Nova entrada no topo de `RELEASES`: `version` = a última + 1, `date` = `date +%Y-%m-%d`, `title` = o tema da
      versão em poucas palavras (se o usuário não deu um).
- [ ] Cada nota vira um item de `notes`: `kind`, `items`, `pictures`, `character` e `icon` do cabeçalho, `title` do `#`, `text` do corpo.
- [ ] Junte as que falam da mesma coisa. Mire em 3 a 5: acima disso, corte as menores.
- [ ] Dentro de cada `kind`, a mais importante primeiro. O modal já separa as seções.
- [ ] Nunca mude nem renumere versão já lançada: cada navegador guarda o número da última que mostrou.
- [ ] Apague as notas usadas e as cortadas, nunca o README. Diga na resposta o que cortou.

## 3. Conferir

- [ ] `npm run typecheck && npm run lint && npm test` (`releases.test.ts` confere ordem, chaves e tamanho dos textos).
- [ ] Responda com o título, as notas como ficaram, o que ficou de fora e que falta o usuário commitar e publicar. O
      jogador vê o modal ao recarregar o jogo depois do deploy.
