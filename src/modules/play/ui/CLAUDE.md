# Tela de jogo

Mais perto do código: [cena](scene/CLAUDE.md), [cliques, modos e filas](interaction/CLAUDE.md), [guia e tutorial](guide/CLAUDE.md), [tela da visita](visit/CLAUDE.md).
`game-screen.tsx` monta cena, HUD e, por cima, um overlay por vez. Peças básicas (botão de compra, preço, painel, retrato) ficam em `kit/`: procure lá antes de criar.

## Relógio (`clock/`)

- A raiz (`Game`, `VisitScreen`) **nunca lê a hora no render**: o tempo passa quatro vezes por segundo, e a tela toda redesenharia junto.
- Contador na folha: `useNow`. Algo que só muda de vez em quando (cozinhando, pronto): `useNowValue`, que redesenha só quando o valor muda.
- Handler decide com `clock.now()`, a hora do clique. Tudo na hora do servidor, nunca `Date.now()`.

## Falar com o servidor (`state/`)

- `run` (`useServerLine`) **enfileira**: uma ação por vez, na ordem dos cliques, e nenhuma é recusada por chegar cedo. Por isso botão de compra precisa de
  `disabled={pending}`, senão dois cliques compram duas vezes.
- `null` é só falta de resposta, ou ação que perdeu o sentido enquanto esperava (`stillApplies`). Regra recusada é `ok: false`, já com o aviso na tela.
- A sync de 15 s não segura ninguém: não sai com ação na fila nem com a aba escondida.
- **Resposta atrasada**: `useGame` descarta só o estado. Clientes e avisos daquele intervalo não vêm em nenhuma outra. A visita descarta inteira.
- **Voltar de outra página**: o Next mostra de novo a tela guardada, com o estado antigo, mas a página já rodou `loadGame`, que grava a sync. Por isso `useGame`
  adota também o `initialSnapshot` novo.
- **Dinheiro na mão dos clientes** (`hall-guests.ts`): o servidor credita na sync, mas o `snapshot` de `useGame` vem sem o que os `guests` em cena não
  pagaram. A cena chama `onGuestSettled` uma vez por cliente (comeu, perdeu a cadeira ou a edição abriu); sem isso, o saldo da tela fica baixo até `MAX_HOLD_MS`.
- O resumo da ausência (`sync-summary.ts`) sai de `lastSync`, não de `ctx.notices`.
- Em arquivo `"use server"` só se exportam funções async. Nome começado por `use` dispara a regra de hooks do Biome: por isso `applySurface` e `applySurfaceStyle`.

## O que abre sozinho (`self-opening/`)

Um por vez, só no modo jogar e com nada aberto. A ordem está em `first-to-open.ts`: parabéns de nível → moedas devolvidas → "O que mudou" → raspadinha → despedida. Janela
nova que abre sozinha entra nessa lista, nunca por conta própria. Usa `useSelfOpenedDialog`, que ignora o clique que era para a cena.

- O último nível e a última versão vistos ficam no navegador (`browserStore`): a subida que veio com o jogo fechado também é comemorada. Quem chega no nível 1 começa da versão atual.
- Moedas devolvidas: quem lembra é o servidor (`wallet.unseenRefund`). O motivo é um texto fixo, a trocar na próxima devolução.

## Tempos da cozinha (`kitchen-times/`) e despedida (`farewell/`)

- `kitchenTimesAt` devolve instantes, nunca "quanto falta": assim só muda quando algo acontece, e a tela não redesenha à toa. A comida do balcão conta a partir de `serverNow`.
- Hora do relógio (`whenText`) é a do aparelho: nunca na página que vem do servidor, só em cartão ou janela que abre depois.
- A despedida responde ao prato que encheu a cozinha (`filledAt`), por isso não aparece ao abrir o jogo.

## HUD e painéis

- **Onde vai um botão**: na barra, o que se faz todo dia (no máximo 6, o que cabe no celular); nos cantos de baixo (`HudCorner`), só o que espera agora e depois some; no menu do avatar (`PlayerMenu`), o que é do jogador e do jogo.
- **Passar o mouse mostra, clicar age**: com o mouse em cima, poucas palavras em uma etiqueta (`HoverTag`); a madeira fica para tabela de números e botões. No toque só há o clique, então o cartão do balcão traz os mesmos números (`CounterNumbers`).
- **Ação de móvel** tem sempre o mesmo ícone (`ACTION_ICONS`, em `kit/action-tile.tsx`): em cartão e menu, `ActionTile`; em botão com texto, `ActionIcon`.
  Ordem: o que melhora, o lugar, e o que destrói por último. Em barra e janela, o botão principal é o último.
- Números dos cards "como funciona" (`hud/explain/`) vêm das regras puras dos módulos, nunca digitados no texto.
- O fluxo mostrado é `comingPerHour` (`hall-facts.ts`): zero sem comida. `dining.customersPerHour` é o fluxo com comida.
- **Loja** (`panels/shop/`): `ShopSection` é sempre a aba, nunca o grupo. O que a peça soma vai no card; o resto, na tooltip. A chave da aba fica no navegador (`use-shop-memory.ts`): última aberta e novidades já vistas neste nível.
  O que se compra em ordem e vale para a casa toda vai em Melhorias. O Baú não é da loja: é o overlay `chest`, aberto pela edição.
- **Missões** (`goal-sections.ts`): diz o que vai em "Hoje" e em "Mais", o que há para resgatar e o que é novidade (vista por navegador). Durante as lições não há seções.
- **Provador** (`try-on/`): só troca o `cafe` que a cena recebe; nada vai ao servidor até comprar na barra. A cena fica só para olhar, e o painel de onde o jogador
  veio continua montado, escondido: "Voltar" o mostra como estava.
- **Ampliação à vista** (`expansion-offer.ts`): o clique no terreno só abre a confirmação com o preço. Não existe na visita.

## Cartas e presentes (`letters/`, `gifts/`)

- O aviso de carta ou presente novo é da tela (uma vez cada, enquanto ela está aberta), não de `ctx.notices`.
- A folha mostra uma carta só, sem histórico: ao responder, ela vira para a original (`replyTo`) sem perder o rascunho. Esc não fecha rascunho (`isDraft`).
- Escrever, e falar na lanchonete de um vizinho, só com `canTalkToNeighbors`; no lugar do botão fica `LettersLocked`. Ler, sempre.
- `useUnwrapping` segura o que há dentro até o pacote parar de tremer.

## Andar em casa (`presence/`)

Nenhuma ação da própria lanchonete espera o personagem nem olha onde ele está. Móvel posto em cima dele na edição: `stepAside` o tira de lá ao voltar a jogar.

## Falar e ouvir (`presence/`, `hud/speech-bar.tsx`)

- `attention.ts` é o único lugar que diz se há alguém na tela. Ler não deixa sinal: a falta de mouse e tecla segura o balão, nunca prova que a pessoa saiu.
- A cena avisa a frase lida (`onWordsRead`); `markRead` a manda no próximo pedido de presença. Trocar de aba avisa o servidor na hora (`lookAway`).
- Painel aberto (`coversRoom`) ou edição param o tempo dos balões. Overlay novo que não cobre a sala entra em `BESIDE_ITEM`.
- O rascunho da fala fica em um `Store`, para a tela toda não redesenhar a cada letra.

## Foto e som

- **Foto do salão** (`picture/`, no servidor): usa as medidas da cena que não dependem do Pixi. Veja [cena](scene/CLAUDE.md).
- **Som** (`audio/`): um só `AudioContext` na página (`audio-output.ts`), que só abre em um clique ou tecla. Os efeitos ficam mudos sem isso, desligados ou com a aba escondida.
