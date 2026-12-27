# Arquitetura

Next.js 16 (App Router) + Postgres via **postgres.js** (SQL na mão, sem ORM)
+ PixiJS para a cena isométrica + React/Tailwind para a interface.

## Organização por domínio

```
src/
  app/                 # SÓ roteamento do Next: páginas finas que montam UI de módulos
  modules/
    catalog/           # conteúdo estático do jogo (receitas, móveis, níveis, missões)
    identity/          # contas, senha, sessões, provedores de login
    cafe/              # layout da lanchonete: grade, móveis posicionados, piso/parede/porta, ampliação
    kitchen/           # fogões (cozimento, estragar), balcões (porções) e despensa
    dining/            # salão: simulação de clientes, garçons, reputação
    economy/           # carteira (moedas, premium) e extrato
    progression/       # XP, níveis, missões, desafios
    social/            # vizinhos: registro de pedidos/ajudas, limites por janela de tempo, sujeiras, favoritos, cartas, presentes e quem está visitando quem
    play/              # orquestração entre módulos + tela de jogo (cena Pixi, HUD)
  shared/
    kernel/            # DomainError, ensure, constantes de tempo
    db/                # pool postgres.js, Db, withTransaction
    config/            # nome do jogo etc.
    format/            # números curtos ("1,25 mi")
    tip/               # tooltip de detalhes dos cards (cardápio e loja): useTip + Tip
    theme/             # game-ui.css + game-ui/<peça>.css: classes gm-* do visual da interface
scripts/db-migrate.ts  # runner de migrações
patch-notes/           # notas da próxima versão, até a skill commit-releases levá-las para o catálogo
art/                   # originais das imagens: PNG em sprites/, e o SVG de parte deles (ver art/README.md)
```

## Camadas dentro de um módulo (hexagonal pragmática)

```
modules/<m>/
  domain/            # regras puras: tipos + funções. Sem I/O, sem React, sem Date.now().
  application/       # casos de uso (1 por arquivo) + ports.ts (interfaces de repositório)
  infrastructure/    # repositórios SQL (implementam os ports) + migrations/*.sql
  ui/                # componentes React apresentacionais do módulo (+ server actions, se houver)
  index.ts           # API pública SERVER (começa com import "server-only")
  client.ts          # API pública CLIENT-SAFE: tipos de view, funções de domínio puras, componentes
  CLAUDE.md          # regras e invariantes do módulo (o `play` tem mais um por área, dentro das pastas)
```

Regra de dependência: `ui → application → domain` e
`infrastructure → application/domain`. **Domain não importa nada** além de
`@/shared/kernel` e `@/modules/catalog`. O domain do `play` lê também os
`client` dos módulos que ele compõe: são contas sobre as views deles.

**Pastas do `play`**: `domain/` (contas puras), `application/` com `contracts/` (o que vai para a tela), `pipeline/` (como uma ação roda),
`lookups/`, `effects/`, `use-cases/<assunto>/`, `neighbors/`, `residents/` e `showcase/`; e `ui/`, uma pasta por assunto da tela.
O que há em cada uma: [CLAUDE.md do play](../src/modules/play/CLAUDE.md).

## Fronteiras entre módulos

1. De fora, um módulo só é acessado por `@/modules/<m>` (server) ou
   `@/modules/<m>/client`. Imports profundos são bloqueados pelo Biome.
2. Módulos de jogo (`cafe`, `kitchen`, `dining`, `economy`, `progression`,
   `identity`, `social`) **não importam uns aos outros**. Podem importar apenas
   `catalog` e `shared`.
3. Tudo o que envolve mais de um módulo (ex.: "escolher receita" = debitar
   moedas + mudar fogão + contar missão) é um caso de uso do **`play`**, que
   compõe as APIs públicas dentro de uma única transação.
4. Referências entre módulos são por id (`player_id`, `placed_item_id`). A
   única FK entre schemas é `player_id → identity.users(id)`; a consistência
   do resto (ex.: fogão ↔ móvel posicionado) é responsabilidade do `play`.

## API pública server (padrão)

```ts
// modules/kitchen/index.ts
import "server-only";
export function kitchen(db: Db) {
  const stoves = new SqlStoveRepository(db);
  return {
    chooseRecipe: (input: ChooseRecipeInput) => chooseRecipe({ stoves }, input),
    // ...
  };
}
export type { StoveView, ... } from "./application/views";
```

- Casos de uso recebem `now: Date` no input. **Ninguém lê o relógio** fora
  da borda (server action), que chama `systemNow()` uma vez por request.
- Regras violadas lançam `DomainError("kitchen.stove_busy")`. Lançar dentro
  da transação faz rollback. A borda traduz o código para pt-BR usando
  `messages` exportado pelo `client.ts` do módulo.
- Leituras para a tela retornam **views** serializáveis (sem `Date`:
  timestamps em ms epoch `number`), para atravessar server → client.

## Fluxo de uma ação no jogo

```
clique no navegador
  → server action em play/ui/actions.ts → perform(): requireUser, zod, now = systemNow()
    → runPlayerAction(user, now, work) → withTransaction(tx) → PlayContext
        initAndLock(ctx)               # cria café/carteira/progresso/salão no 1º acesso → select ... for update: serializa ações do jogador
        syncWorld(ctx)                 # lê o estado de uma vez (loadWorld) → calcula clientes, porções e boost até now → grava tudo junto → XP e missões
        openChallenges(ctx)            # vence os desafios antigos e sorteia os novos
        work(ctx)                      # use case do play (application/use-cases/<assunto>/*) compondo módulos
        buildSnapshot(ctx, ...)        # GameSnapshot com as views
  ← ActionResult { ok, snapshot } | { ok:false, code, error (pt-BR), snapshot }
```

**Vários passos nos fogões** (`workAtStoves` → `runKitchenSteps`): o que se junta enquanto a resposta anterior não vem vai em um pedido e uma
transação só. Passo recusado sai, e os outros valem.

**Ação na lanchonete de um vizinho** (`play/ui/visit-actions.ts` →
`application/neighbors/run-neighbor-action.ts`): mesma ideia com dois
`PlayContext` na mesma transação. Trava as duas lanchonetes em ordem de
`player_id` (evita deadlock), simula só o salão do dono e devolve um
`VisitSnapshot`. Só olhar (`syncVisit`, a página) é outro caminho, `lookAtCafe`:
uma transação só de leitura, sem lock, que calcula a sync sem gravar
(`peekWorld`). Ninguém espera por ninguém.

**Quem está andando na lanchonete** (`src/app/play/presence/route.ts` → `play/ui/presence/presence-edge.ts` →
`application/pipeline/run-presence.ts`):
a única rota HTTP do jogo além das imagens de link, fora das server actions porque o Next as roda uma por vez e ela é chamada a cada
segundo. O jogador, na própria lanchonete ou em visita, manda para onde quer ir (`walk-at-cafe.ts`) ou o que fala; o servidor calcula o caminho e o
guarda em `social.visits` com a hora de início, e a posição sai dessa conta em qualquer lado. Sem transação
nem lock: cada um só escreve a própria linha. A resposta diz quem está lá, o dono inclusive, e o que
foi dito (`social.spoken_lines`). O pedido também conta se há alguém na tela (`isAway`) e quais frases o dono já leu. As lidas e as de quem foi embora são apagadas.

O navegador também chama `sync` periodicamente (≈15 s) para ver moedas
entrando. Contadores de tempo (cozinhando, estraga em...) são calculados no
cliente com as funções puras de domínio + diferença de relógio servidor.
Esse relógio fica em `play/ui/clock/`: só quem mostra a hora redesenha quando
ela anda, nunca a tela toda. As ações do jogador saem em fila, uma por vez
(`ui/state/use-server-line.ts`).

**O link de uma lanchonete** (`src/app/cafe/[username]/`): página pública e a imagem da prévia (`opengraph-image.tsx`), as duas de
`loadCafeShowcase`, que só lê o que está gravado. A foto sai de `play/ui/picture/`: um SVG com as imagens do jogo nas posições da cena, convertido
com `sharp`, e o letreiro por `next/og`. A do próprio jogo (`src/app/opengraph-image.tsx`) é desenhada no build. O servidor lê essas imagens do
disco: arte de uma pasta nova precisa entrar em `PICTURE_FILES` (`next.config.ts`), senão falta na foto em produção.

**Os vizinhos do jogo** (GDD §12) não existem no banco: a sala vem do catálogo (`content/residents/`) e o movimento sai do relógio
(`play/domain/resident-*.ts`, montado em `play/application/residents/`). A visita devolve o mesmo `VisitSnapshot`. Do visitante se grava o pedido de comida (`neighbor_actions` sem dono) e onde ele está e o que fala, com a chave do catálogo no lugar do dono
(`resident_key`): dois amigos lá se veem.

## Banco de dados

- Um **schema Postgres por módulo**: `identity.users`, `kitchen.stoves`...
- IDs: `uuid` com default `uuidv7()`: nativo no Postgres 18; no 17 (Supabase), a migração
  `identity__ensure_uuidv7` cria uma equivalente em `public`.
- **Poucas idas ao banco**: na Vercel cada consulta atravessa a rede. Leituras independentes vão juntas
  (`Promise.all`: o driver manda todas de uma vez pela mesma conexão) e o repositório lembra o que já leu
  na transação (`Memo`, em `shared/db`). Só entra no `Memo` o que o lock da lanchonete protege, nunca lido
  antes dele (ou tudo em uma transação só de leitura), e todo método que grava dá `forget` ou `change`. Por isso `cafe(db)`, `kitchen(db)` etc.
  valem por uma transação: não guarde a instância.
- Colunas `snake_case`; o driver converte para `camelCase` no TS.
- Tempo: `timestamptz`. Dinheiro/contadores: `integer`/`bigint`.
- Migrações: `src/modules/<m>/infrastructure/migrations/<YYYYMMDDHHMM>__<m>__<o_que>.sql`,
  aplicadas em ordem global pelo prefixo. **Migração aplicada nunca é
  editada**: crie outra. No banco local, `npm run db:migrate`.
- **Em produção, as migrações rodam sozinhas**: na Vercel, depois que o build dá certo e antes de a versão nova entrar no ar. Não há
  passo manual ao publicar. Isso é configurado no projeto da Vercel, não neste repositório. Se o build falha, o banco não muda.
  Por alguns instantes, a versão antiga roda com o banco já migrado: a migração precisa servir às duas. Coluna nova pede default ou
  aceita null; coluna que saiu de uso só é removida em uma versão seguinte. Todas as pendentes entram em **uma transação só**.
  Quando não dá para servir às duas (como mudar a escala do dinheiro), a versão antiga precisa falhar, nunca gravar errado: veja
  [Moedas e XP valem 10 vezes mais](decisions/economia.md#2026-12-23--moedas-e-xp-valem-10-vezes-mais).
- SQL sempre com tagged template (`sql\`... ${valor}\``), nunca concatenação.

## Autenticação (identity)

Implementação própria: senha com `scrypt` (node:crypto) + sal; sessão
aleatória de 32 bytes no cookie `lm_session` (httpOnly, sameSite=lax,
`secure` via `COOKIE_SECURE`), guardada no banco como hash SHA-256. A porta
`OAuthProvider` e a tabela `identity.external_accounts` já existem para
plugar Discord/Google/OIDC depois.

## Renderização

- Cena isométrica em PixiJS (tile 64×32), montada num componente client.
  Ordenação de profundidade por `x + y`.
- Arte em `public/sprites/` (WebP a 6× a escala da cena), referenciada por
  `visual.sprite` no catálogo (móveis e pratos) e pela chave do personagem
  (`actors/<chave>/<chave>_<pose>.webp`, montado em `play/ui/scene/actor-art.ts`). A cena espera só as imagens **daquela** lanchonete
  (`scene-art.ts`); peça nova chega antes de ser desenhada, e cada cliente traz as suas ao entrar. Nunca carregue o catálogo inteiro. Sem sprite, desenha o placeholder com `Graphics` a partir de
  `visual`. Como produzir arte nova: [decisions/arte.md](decisions/arte.md).
  O original de cada imagem é o PNG de `art/sprites/`; `npm run art:webp` gera a versão do jogo. Parte dos PNGs sai dos SVGs de `art/svg/`: mude lá, nunca o PNG.
  Em produção o navegador guarda as imagens por um dia (`next.config.ts`): arte trocada pode demorar esse tempo a aparecer para quem já a tem.
- O fundo (`play/ui/scene/backdrop/`) é uma cidade finita e determinística:
  `city-plan` (ruas e quarteirões), `city-props` (prédios, árvores), `lanes` +
  `traffic` (carros; lógica pura e testada) e os arquivos que desenham.
  `cafe-lots` + `neighbor-cafes` põem os cafés dos vizinhos (`snapshot.city`,
  montado em `ui/state/city-neighbors.ts`), a única parte clicável.
  As pessoas ficam em `scene/actors/`: `actor-layer.ts` coordena `customers.ts` (a visita de cada
  cliente, com quem entra e quando em `arrivals.ts`) e `waiter-crew.ts` (pedidos dos garçons).
  `visitors.ts` desenha os jogadores (o dono e as visitas), os únicos que são reais. O caminho entre os móveis é regra do
  `cafe` (`domain/walking.ts`), a mesma no servidor e na cena.
  `actors/trip.ts` leva os clientes entre o carro e a porta, e `actors/taxi-stand.ts` cuida da fila para ir embora (`scene/door/`:
  `door.ts` decide quem passa, `door-view.ts` desenha, `door-sign.ts` põe o "Já volto" enquanto não há comida). Quem está fora fica na
  camada da rua, atrás da parede, e só aparece pelo vão. Sprites já
  clareados em `public/sprites/backdrop/`, para não competir com a sala.
- Conversas (`play/ui/scene/chat/`): `pick-dialogue.ts` escolhe quem fala o
  quê (puro; `earshot.ts` diz quem está perto), `chat.ts` cuida dos turnos e dos descansos (puro, relógio por
  `tick`) e `speech-layer.ts` desenha os balões, inclusive os dos jogadores, e as plaquinhas com o nome deles. As falas são conteúdo, em
  `catalog/content/{characters,dialogues}.ts`. `actors/cast.ts` decide qual
  personagem é o próximo cliente; `actors/bike-trip.ts` é a ida e volta de bicicleta.
- HUD, lojas e painéis em React por cima do canvas. O visual vem das classes
  `gm-*` (`shared/theme/game-ui/`, um arquivo por peça) e da arte em `public/ui/`; qualquer
  módulo pode usá-las. Tailwind fica para layout.
- Música de fundo sintetizada com Web Audio em `play/ui/audio/` (sem
  arquivos): a partitura é dado puro, agendada com antecedência no relógio
  do `AudioContext`; o contexto é suspenso com a aba escondida ou tudo desligado. A fanfarra de missão e de nível
  (`success-sound.ts`) também é sintetizada; o som de dinheiro (`cash-sound.ts`) é o único gravado, em `public/sounds/`. Um só `AudioContext` para a página,
  em `audio-output.ts`.

## Testes (mínimo)

Vitest nas regras de domínio críticas (ciclo do fogão, simulação do salão,
XP/níveis, colocação na grade) e no caminho do dinheiro no `play` (sync e
resgates), que roda as regras de verdade dos módulos sobre um jogador na
memória: `contextInMemory`, com o `<m>Over(deps)` de cada módulo. Nada nos
testes toca o banco. Arquivos `*.test.ts` ao lado do código. `npm test`.
