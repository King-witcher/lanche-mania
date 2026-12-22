# Módulo `cafe`: layout da lanchonete

Dono da **grade** (tier de ampliação → tamanho), dos **móveis posicionados**
(posição e rotação), do **piso, parede e porta** aplicados e das **superfícies
compradas**. Regras do jogo: GDD seções 6 (lugares/decoração) e 8.

## Invariantes

- A grade é quadrada (`size × size`, via `EXPANSIONS[tier].size`). Ampliar
  só aumenta o tier; os móveis mantêm as coordenadas.
- `(x, y)` é o tile do canto superior esquerdo. O móvel ocupa
  `footprint(móvel, rotação)`: 90/270 trocam `width`/`depth`.
- Nenhum móvel sai da grade nem se sobrepõe a outro (`canPlace`). Mover
  ignora o próprio item (`ignoreItemId`).
- **Enfeite de parede** (`wall_decor`, `domain/wall.ts`): `(x, y)` é a casa ao pé
  da parede e a rotação diz qual parede: 0 = direita (`y = 0`), 90 = esquerda
  (`x = 0`); 180 e 270 não existem. Não ocupa o chão (`occupiedCells` devolve
  vazio), só colide com outro enfeite da mesma parede e não cobre a porta
  (`doorCell`). Ampliar leva a porta para casas novas, então nunca cai sobre um enfeite.
- Lugar (`seating`, `countSeats`, GDD §6) = cadeira virada para uma mesa
  que ela toca (`FACING` por rotação) e com passagem: uma casa livre ao lado
  da cadeira ou da mesa alcançável, só por casas livres, a partir de uma casa
  ao lado de um balcão. Precisa do `size` da grade. Cada cadeira conta uma
  vez; `seating` também diz o motivo (`no_table`, `not_facing`, `no_access`)
  e a casa de onde o garçom serve (a cena usa a mesma conta).
- `decorScore` = soma do `decorScore` do catálogo de todos os móveis e da
  porta em uso (as outras compradas não contam).
- **Baú** (`cafe.stored_furniture`): peças do jogador fora da sala, só chave e
  quantidade (a peça volta com outro id). `storeItem` segue as regras de `removeItem`;
  `placeStoredItem` não checa nível. Guardado não conta em `seats` nem `decorScore`.
- Superfície é comprada uma vez (`cafe.owned_surfaces`) e aplicada à
  vontade; aplicar exige posse e troca o piso, a parede ou a porta conforme o `kind`.
- Regras de nível: o caso de uso recebe `playerLevel` e compara com o
  `unlockLevel` do catálogo (`cafe.locked_by_level`).
- O último fogão e o último balcão não podem ser removidos
  (`ensureNotLastAppliance`): os extras têm nível mínimo, e sem eles o
  jogador novo ficaria preso.
- `createCafe` é idempotente (`on conflict do nothing`).

## API pública

Server (`@/modules/cafe`): `cafe(db)` →
`createCafe`, `lockCafe`, `placeItem`, `moveItem`, `removeItem`, `storeItem`, `placeStoredItem`, `expand`,
`acquireSurface`, `applySurface`, `getCafeView`. Tipos: `CafeView`,
`PlacedItemView` e os inputs/resultados.

Client (`@/modules/cafe/client`): `footprint`, `occupiedCells`, `isInside`,
`canPlace`, `countSeats`, `seating` (status de cada cadeira e motivo), `decorScore`, `doorCell`, `isWallPiece`, `onOtherWall`, `WALL_ROTATIONS`, `FACING` (para onde a cadeira olha), `ROTATIONS`, `isRotation`, tipos de
view e `messages` (pt-BR por código de erro).

## Erros (`DomainError`)

`cafe.not_found`, `cafe.item_not_found`, `cafe.unknown_furniture`,
`cafe.unknown_surface`, `cafe.unknown_tier`, `cafe.out_of_bounds`,
`cafe.overlap`, `cafe.not_on_wall`, `cafe.on_door`, `cafe.locked_by_level`, `cafe.max_size`,
`cafe.surface_owned`, `cafe.surface_not_owned`, `cafe.last_stove`,
`cafe.last_counter`, `cafe.not_in_chest`. Ao criar um código novo,
adicione a mensagem em `ui/messages.ts`.

## O que este módulo NÃO faz (é do `play`)

- Não cobra nem reembolsa: `expand` e `acquireSurface` devolvem o `price`;
  `placeItem` não sabe o preço; o reembolso de 50% na venda é do `play`.
- Não conhece fogões/balcões em uso: antes de `removeItem`/`storeItem`, o `play`
  tira o móvel do `kitchen` (que recusa um com comida), e registra fogões/balcões
  no `kitchen` com os itens devolvidos por `createCafe`/`placeItem`/`placeStoredItem`.
- Não lê nível/XP: recebe `playerLevel` no input.
- Não abre transação: `lockCafe` (`select ... for update`) é chamado pelo
  `play` no início de cada ação, com o `db` da transação.
