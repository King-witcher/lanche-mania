---
name: catalog-content
description: Adiciona ou ajusta conteúdo estático do jogo em src/modules/catalog/content/ (receitas, móveis, pisos/paredes, ampliações, missões, desafios e missões especiais com data, estado inicial) com checagem de chaves persistidas, níveis de desbloqueio e uma tabela de sanidade de balanceamento. Use ao criar um prato, móvel, superfície, tier de ampliação ou missão, ou ao mudar preço/tempo/porções.
---

# Conteúdo do catálogo

Fontes da verdade: tipos em `src/modules/catalog/types.ts`, dados em
`src/modules/catalog/content/*.ts`, regras em [docs/GDD.md](../../../docs/GDD.md)
(§3 economia, §4 cozinha, §6 salão, §7 progressão, §8 layout).

| Arquivo | Conteúdo |
|---|---|
| `content/recipes.ts` | `RECIPES` |
| `content/furniture/<tipo>.ts` | `FURNITURE`, um arquivo por tipo (`wall-decor.ts`: enfeites de parede) |
| `content/paints.ts` | `PAINTS` (pisos e paredes) |
| `content/style-lines.ts` | `STYLE_LINES`: as coleções (no código, `line`) e a paleta de cada uma |
| `content/decor-sets.ts` | `DECOR_SETS`: conjuntos de enfeites que valem mais juntos |
| `content/event-collections.ts` | `EVENT_COLLECTIONS`: peças à venda só durante um evento, um arquivo por evento em `content/events/` |
| `content/keepsakes.ts` | `KEEPSAKES`: enfeites que só existem como presente entre vizinhos |
| `content/trophies.ts` | `TROPHIES`: peças raras que só o jogo dá, à mão. O jogo desenha a borda dourada: a arte vem sem ela. Nada pessoal aqui: o repositório é público |
| `content/doors.ts` | `DOORS` (com `PAINTS`, formam `SURFACES`) |
| `content/comfort.ts` | `COMFORT_LEVELS`: conforto da casa, em níveis comprados em ordem |
| `content/progression.ts` | `EXPANSIONS`, fórmulas de XP/nível/garçom |
| `content/supplies.ts` | `SEASONINGS` e `POTIONS` (juntos, `SUPPLIES`): o que se compra na Despensa e se gasta. `pairsWith`: os pratos em que o tempero rende mais; `drinks`: as bebidas em que ele também vai (bebida nova: decida quais temperos doces servem) |
| `content/missions.ts` | `MISSIONS`, na ordem do jogo, e `MISSION_SLOTS` |
| `content/challenges.ts` | `CHALLENGES` (modelos dos desafios), esforço e prêmio de cada tamanho |
| `content/special-challenges.ts` | `SPECIAL_CHALLENGES`: missões com data, lançadas à mão |
| `content/characters.ts` | `CUSTOMERS`, `WAITERS` (nome, personalidade, falas próprias; a chave dá nome à pasta e aos sprites) |
| `content/cast-awaiting-art.ts` | clientes prontos, com as conversas deles, à espera da arte |
| `content/dialogues.ts` | `DIALOGUES` (papo geral, amizades, rixas e conversas raras) |
| `content/releases.ts` | `RELEASES`: o que mudou em cada versão. Só a skill `commit-releases` escreve aqui |
| `content/starting-state.ts` | `STARTING_STATE` (jogador novo) |

## Regras de chave (inegociáveis)

- [ ] `key` é persistida no banco: **nunca renomeie nem remova** uma chave
      existente. Para aposentar, mantenha o item e crie um campo de
      "descontinuado", com decisão registrada. Subir o `unlockLevel` não esconde: os níveis não acabam.
- [ ] Chave nova: `snake_case` em pt-BR sem acento (`torta_de_limao`), única
      no seu array. `name`/`title` em pt-BR com acento.
- [ ] Referências por chave precisam existir: `MISSIONS[].goal.recipeKey`,
      `STARTING_STATE.furniture[].key`, `floorKey`, `wallKey`, `doorKey`.

## Coerência

- [ ] `unlockLevel` a partir de 1. Não há nível máximo: receita nova continua do último nível que já tem prato, e móvel,
      piso ou parede pode ir além dele. Espalhe, em vez de apertar tudo até o nível mais alto de hoje; item ligado a um item de missão
      não pode ser desbloqueado depois da missão que o pede.
- [ ] Receita: `style` coerente (rápido: minutos; especial: preço alto e poucas
      porções; para render: muitas porções, aguenta a noite, uns 25% menos XP por porção que o nível + 5). Preço alto **e**
      muitas porções domina o nível. 1–4 `prepSteps` (só texto, hoje sem uso na tela; verbos curtos no infinitivo), `cookMs` e
      `freshMs` com as constantes `MINUTE/HOUR/DAY` de `@/shared/kernel/time`,
      `freshMs > cookMs` para pratos longos (ritmo "volte amanhã").
      `description`: uma ou duas frases curtas (até uns 90 caracteres) que deem fome ou um sorriso, fiéis à arte e sem número de jogo.
      Dê ao prato de 1 a 3 fãs nos `favorites` de `characters.ts` (e em
      `docs/characters.md`); `characters.test.ts` confere.
- [ ] Móvel: `kind` correto (`stove`/`counter`/`table`/`chair`/`decor`),
      `size` em tiles, `visual` com cor e
      altura de reserva. **Nenhuma peça tem nota**: toda peça que não é a simples do começo decora igual (GDD §6), e o preço é só pelo visual.
      O que se compra às dezenas (cadeira, mesa, balcão, fogão) fica barato até na coleção mais rica: reformar a sala inteira custa de um a dois
      níveis de moedas na época em que ela libera. O que se compra uma vez pode custar mais. Preço premium só para itens especiais (Diamantes são escassos: 1 por nível, 3 a cada 5).
- [ ] Fogão novo: entra em `MODELS` (`furniture/stoves.ts`) com preço e arte dos 3 níveis
      (`<chave>_1.png` a `_3.png`). O bônus é do nível, nunca do modelo; só o simples (`PLAIN_STOVE`) rende menos e não evolui.
- [ ] Peça avulsa (visual próprio): `line: null`.
- [ ] Conjunto: 2 ou 3 peças só de `decor` e `wall_decor`. Vale mais um enfeite.
- [ ] Conforto da casa (`content/comfort.ts`): é a progressão que não depende de estilo. Níveis novos seguem o passo dos últimos, a cada 3 níveis do jogador.
- [ ] Peça de coleção tem `line`, e a arte segue os materiais e as cores dela.
      Coleção nova precisa de mesa, cadeira, decoração, piso e parede (`style-lines.test.ts`). E de uma foto para a loja: acrescente em `art/line-photos.mjs` e rode. No máximo 2
      peças da coleção por nível, que contam como uma novidade; cadeira nova chega com uma mesa da coleção.
- [ ] Evento: arquivo novo em `content/events/` com início e fim (`-03:00`), ícone `gm-icon-*` e peças com `line: null`. Nunca em
      `FURNITURE`/`SURFACES`. O preço é o mesmo em qualquer nível. Níveis variados a partir do 7, com uma ou duas peças
      mais caras em níveis altos, para quem está na frente também ter o que comprar.
      Enquanto o evento dura, cada peça diferente soma 2% além do limite da sala: conte as peças antes de criar uma coleção grande. Acabou? Não
      remova: os jogadores têm as peças. Pratos do evento vão em `recipes` (exemplo: `events/christmas-recipes.ts`): um por faixa de nível, com os
      números de um prato comum, sem fãs e nunca em `RECIPES`. As falas do elenco durante ele vão em `talk` (exemplo: `events/christmas-talk.ts`).
- [ ] Lembrança (presente): algo que ninguém compraria para mobiliar uma lanchonete, de chão e com `line: null`. Poucas românticas (coração só nelas):
      a maioria é para irmão e amigo. O nível é o de quem dá; espalhe também depois do último de hoje. As mais caras vêm em `wrapping: "golden"`.
- [ ] Enfeite de parede (`wall_decor`): `size.depth` é 1 e `size.width` são as casas de
      parede; `visual.height` é a altura do topo da arte (a parede tem 96). Não ocupa
      piso, então custa mais que um enfeite de chão.
- [ ] Porta: desbloqueio a partir do nível 5.
- [ ] Arte: item novo sem `visual.sprite` aparece como placeholder. Para
      gerar o sprite (móvel ou prato), use a skill `generate-art` (Codex) e
      ajuste `visual.height` ao topo da arte.
- [ ] Missão: a ordem do array é a ordem do jogo; pode inserir no meio. Uma
      lição por missão, com `tip` dizendo por que ajuda, depois do nível que
      libera o que ela pede. Recompensa proporcional ao esforço.
- [ ] Desafio: texto com `{customer}`, `{dish}`, `{dishes}`, `{count}`, `{times}`, `{line}` ou `{item}`, sem palavra com gênero para o
      cliente. Os três do dia são de temas diferentes: prefira um tema com poucos modelos. Todo `sizes` precisa
      seguir possível em qualquer nível (`draw-challenges.test.ts`).
- [ ] Missão especial (data marcada): copie o exemplo do topo de `content/special-challenges.ts`. Datas com `-03:00`;
      `effort` 1 equivale a ~5 dias de meta (`size: "timed"`). Confira que o prato ou item já liberou no nível dos jogadores.
      Evento real (Copa, festa) entra só como tema: sem nome, logo ou mascote oficial.
- [ ] Ampliação: `tier` sequencial, `size` crescente e par, preço crescente.
- [ ] Personagem ou fala: leia antes [docs/characters.md](../../../docs/characters.md)
      (voz, relações, cuidados) e atualize lá o que mudar.
- [ ] Personagem: o nome do garçom é persistido (não renomeie nem reordene
      `WAITERS`). Personalidade vem de ofício, mania ou hobby, nunca só de
      origem ou fé, que também não viram rixa nem piada. Olhe o elenco
      inteiro: nenhuma etnia concentrada em quem serve.
- [ ] Fala: até 80 letras e 4 turnos; as gerais (`customer`/`waiter`) sem
      palavra com gênero. Duas pessoas que se gostam ou implicam merecem um
      diálogo próprio; assunto especial leva `rare`; agradecimento de quem vai embora, `farewell`.
- [ ] `STARTING_STATE`: coordenadas dentro de 10×10, sem sobreposição,
      cadeiras ortogonalmente vizinhas de mesas.

## Tabela de sanidade (receitas)

Rode a partir da raiz do repo (o script fica no scratchpad da sessão, **não**
no repositório; o `tsx` resolve o alias `@/` pelo `tsconfig.json`):

```ts
// <scratchpad>/recipes-table.ts
import { RECIPES } from "/abs/path/to/repo/src/modules/catalog/index.ts";
const H = 3_600_000;
console.table(RECIPES.map((r) => {
  const profit = r.servings * r.pricePerServing - r.cost;
  return {
    key: r.key, lvl: r.unlockLevel, cookH: +(r.cookMs / H).toFixed(2),
    freshH: +(r.freshMs / H).toFixed(2), "moedas/check-in": profit,
    "moedas/h/fogão": Math.round(profit / (r.cookMs / H)),
    "porções/h/fogão": +(r.servings / (r.cookMs / H)).toFixed(1),
  };
}));
```

```bash
npx tsx <scratchpad>/recipes-table.ts
```

Confira:
- [ ] Compare os estilos: especial ganha em moedas por porção; para render,
      em porções. Nenhuma receita pode ser pior em tudo que outra já liberada
      (`recipes.test.ts`).
- [ ] Lucro sempre positivo.
- [ ] `porções/h` vs demanda do salão (GDD §6, ~16 clientes/h no início):
      pratos rápidos são limitados pelos clientes, não pelo fogão.

Para análise de progressão completa use a skill `balance-economy`.

## Fechar

- [ ] Mudou uma **regra** (não só números)? Atualize `docs/GDD.md` e use
      `record-decision`. Só números: não precisa mexer no GDD.
- [ ] Prato, móvel ou missão nova, ou número que o jogador vai notar? Nota em [patch-notes/](../../../patch-notes/README.md).
- [ ] `npm run typecheck && npm test`.
- [ ] Opcional: subagente `game-design-keeper` (originalidade e aderência ao GDD).
