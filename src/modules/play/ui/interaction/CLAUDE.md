# Cliques, modos e filas

Modos da tela: jogar, editar, posicionar e usar (algo da Despensa na mão). O que está aberto por cima é um só `Overlay`.

## Filas otimistas (`use-action-queue.ts`)

Mostram já feito o que ainda não teve resposta. Mandam em ordem e repetem quando não há resposta, então **repetir precisa ser seguro**: a segunda vez tem de ser recusada sem mudar
nada. Só os móveis, os pratos escolhidos no Cardápio e os fogões servidos ou limpos aparecem antes da resposta.

- **Cozinha** (`use-kitchen-queue.ts`): cozinhar, servir e limpar vão na mesma fila, para um prato novo nunca chegar antes de o fogão esvaziar. O que se junta vai em um pedido só
  (`atOnce`, `workAtStoves`), e o passo recusado não derruba os outros.
  - O `snapshot` que a tela usa sai dela, já com os fogões esvaziados (`served-dishes.ts`).
  - O Cardápio mostra cozinha e saldo por `withChosenDishes`, nunca direto do `snapshot`: é assim que cliques seguidos acham cada um o seu fogão e não gastam o mesmo dinheiro
    duas vezes. Fora dele, o prato escolhido só aparece com a resposta.
- **Móveis** (`use-layout-queue.ts`): um por pedido. A tela usa o `cafe` da fila, nunca o `snapshot.cafe`. `unsaved-*` é peça ainda sem id real: não pode ser movida, guardada nem vendida.

## Gestos

- Handler de gesto lê o modo por `modeApi.current()`, e o estado por `latest()`: um gesto rápido termina antes de o React renderizar.
- **O que anda com um clique**: chão, cadeira e, na visita, o que tem ação. O clique que fecha algo aberto não anda (`useOpenAtPress`: o menu do botão direito já fechou quando a cena
  recebe o clique).
- **Botão direito** (`item-menu.ts`): menu no modo jogar, girar na edição. É atalho: ação nova ali precisa ter também um caminho por clique, porque no toque não há menu. O que o clique no móvel já faz na hora não entra. Ações de
  `useLayoutActions` rodam nos dois modos: só mexem na seleção quando o modo é a edição.
- **Despensa na mão** (modo `use`): `supplyTargets` diz onde o item serve e o que dá ali; a cena só desenha. Toques seguidos entram na fila de `run`, cada um com
  `stillApplies`, porque o anterior pode ter gastado o resto. Quantas porções vão em cada balcão é do navegador (`useSeasonAmount`).
- A conta de quantas peças cabem está em `room-space.ts`; o texto, em `ui/room-space-text.ts`.
