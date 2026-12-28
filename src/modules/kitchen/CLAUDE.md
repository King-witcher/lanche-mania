# kitchen

Fogões (escolher receita, cozinhar, apressar, estragar,
limpar), balcões (porções de um prato à espera dos clientes) e a despensa
(temperos e poções). Regras de jogo: GDD seções 4 e 5.

## Máquina de estados do fogão

O status **não é armazenado**: é derivado de `recipeKey`, `readyAt` e
`spoilsAt` contra `now` (`domain/stove-status.ts`), igual no servidor e no
cliente.

```
empty ──chooseRecipe──▶ cooking
cooking ──now >= readyAt──▶ ready ──now >= spoilsAt──▶ spoiled
cooking ──rush (Diamantes)──▶ ready     (readyAt = now, spoilsAt = now + freshMs do nível)
cooking ──speedUp (poção)──▶ cooking | ready   (só readyAt adianta; uma por prato, `potionKey`)
ready ──collect / serveToCounter──▶ empty    (porções no balcão)
spoiled ──clean──▶ empty                     (sem reembolso)
cooking | ready ──discard──▶ empty           (sem reembolso)
```

Fronteiras: em `readyAt` exato já está `ready`; em `spoilsAt` exato já
está `spoiled`. Custo de apressar = `max(1, ceil(msRestante / HOUR))`. Tirar 1 h
(`amount: "hour"`) custa 1 e adianta os três instantes do prato juntos; na última hora, vira o mesmo que terminar.

## Invariantes

- Fogão vazio ⇔ `recipeKey = null`; os três timestamps de cozimento são
  todos nulos ou todos preenchidos (check no banco).
- `stoves.prep_steps_done` sobrou das etapas de preparo, que saíram do jogo: nada lê nem grava.
- Balcão: `servings = 0` ⇔ `recipeKey = null` (check no banco). Um balcão
  guarda um só prato; servir o mesmo prato soma porções e mantém `filledAt`.
- Escolha automática de balcão: primeiro um com o mesmo prato, senão o
  primeiro vazio (ordem de id = ordem de colocação).
- Fogão com qualquer prato (inclusive estragado) e balcão com porções não
  podem ser removidos (`ensureRemovable`).
- Estado é chaveado por `placed_item_id`, sem FK para `cafe`: o `play`
  chama `registerAppliance`/`removeAppliance` junto com colocar/vender o móvel.
- **Despensa** (`domain/pantry.ts`, tabela `kitchen.pantry`): uma quantidade por item, que é **porções restantes** no
  tempero e **unidades** na poção. Nunca fica negativa (check no banco).
- **Tempero fica no balcão** (`domain/seasoning.ts`): `seasoningKey` e `seasonedServings`, com `0 ≤ seasonedServings ≤ servings` e a
  chave só enquanto há porção temperada (checks no banco). `pricePerServing` é sempre o do cardápio: o bônus entra na venda
  (`sellServings`), e um prato temperado só em parte sai em duas linhas, com preços diferentes.
- Quem tira porção diz quais saem primeiro (`takeServings`): os clientes levam as temperadas; o vizinho (`serveNeighbor`), as outras.
- **Poção**: `potionSavingFor` diz quanto ela tira, igual no servidor e no cliente. `potion_key` só existe com prato no
  fogão (check no banco), então todo caminho que esvazia o fogão passa por `emptyStove`.
- **Prato de evento**: só vai ao fogo com o evento aberto em `now` (`ensureInSeason`, em `chooseRecipe`). Servir, vender e apressar nunca perguntam: a fornada começada vale até o fim.
- Todo acesso ao repositório é filtrado por `player_id`.

## API pública

- Server (`@/modules/kitchen`): `kitchen(db)` com `registerAppliance`,
  `ensureRemovable`, `removeAppliance`, `chooseRecipe` (→ `{ cost }`), `rushCooking`
  (→ `{ premiumCost }`), `serveToCounter` (→ `{ recipeKey, servings, counterId }`),
  `cleanStove`, `discardDish` (fogão), `discardServings` (balcão), `previewConsumption` (→ `{ sold, view, save }`: em `sold`, uma lista de `SoldServings` por item de `consumption`, na mesma ordem, com o bônus do tempero e sem a gorjeta; `view`, a cozinha sem o que foi comido; nada é gravado antes de `save()`), `serveNeighbor` (preço do cardápio), `seasonCounter` (`servings`: quantas no máximo, `null` = todas; → `{ servings }` temperadas), `getKitchenView`,
  `getPantry`, `stockPantry` (→ `price`, para o `play` debitar), `applyPotion`.
- `kitchenOver(deps)`: a mesma API sobre outros repositórios, para os testes do `play`.
- Client (`@/modules/kitchen/client`): tipos de view, `stoveStatusAt`, `isDiscardable`, `hasCounterFor`, `counterFor` (o balcão que o servidor vai escolher),
  `msUntilReady`, `msUntilSpoiled`, `cookProgress`, `rushCostAt`,
  `quantityOf`, `bonusIfSeasoned` (0 quando não dá para temperar), `seasoningOn`, `counterWorth(counter, tipFactor)` (quanto o balcão rende ao todo, com a gorjeta), `SeasoningRow`, `potionSavingAt`,
  `formatDuration`, `messages`, `RecipePicker` (`tipFactor`: preço e XP aparecem já com a gorjeta; `wantedRecipeKey` opcional: prato que a missão pede; `eventDishes`: os pratos do evento aberto, que vêm no topo com o ícone e o prazo; `servedRecipeKeys`: os que não ganham o selo "Novo"; `kitchen`: o que já está em um balcão ou fogão ganha o selo "No balcão" ou "No fogão"; sem `onChoose`, o cardápio é só para consulta; `stoveLevel`: mostra os tempos, porções e custos do fogão que recebe o próximo prato; `freeStoves`: quantos ainda recebem um; quais cards e em que ordem se decide ao abrir cada aba, para um prato escolhido não trocar o que está sob o próximo clique; `improveStove`: botão para evoluir ou trocar o fogão; `customersPerHour`: movimento normal do salão, para a tooltip dizer quanto a fornada dura), `StovePanel`.

## O que este módulo NÃO faz

- Não mexe em moedas, Diamantes, XP ou missões: devolve custos e
  recompensas e o `play` debita/credita na mesma transação.
- Não lê nível do jogador: recebe `playerLevel` no input.
- Não sabe qual móvel é o fogão: recebe `stoveLevel` em `chooseRecipe`, `rushCooking` e
  `serveToCounter` (tempo, prazo e custo pelo nível ao começar a cozinhar; porções, pelo nível ao servir).
- Não simula clientes: o `dining` decide quanto foi consumido e o `play`
  aplica com `previewConsumption`.
- Não sabe onde o móvel está na grade (isso é do `cafe`).
- Componentes não chamam server actions: recebem callbacks por props.

## Erros (`kitchen.*`)

`stove_not_found`, `counter_not_found`, `stove_busy`, `stove_empty`,
`not_cooking`, `not_ready`, `not_spoiled`,
`unknown_recipe`, `recipe_locked`, `event_over`, `counter_occupied`,
`no_counter_available`, `invalid_servings`, `not_enough_servings`,
`stove_not_empty`, `counter_not_empty`, `nothing_to_discard`,
`counter_empty`, `unknown_supply`, `supply_locked`, `invalid_quantity`,
`out_of_potions`, `potion_already_used`. Textos em `ui/messages.ts`: ao criar
um código novo, adicione a mensagem.
