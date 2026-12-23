# Decisões: Interface

[Índice de decisões](../decisions.md). Mais recente no topo.

## 2026-12-23 — Topo sem o logo: cartão da lanchonete e XP à parte

**Pedido do usuário:** não faz sentido um quadro com "Lanche Mania" e a barra de XP.

**Decisão:** o logo sai do topo do jogo (continua na entrada). No lugar, dois quadros: o **cartão da
lanchonete**, com avatar, nome dela e nome do jogador, que abre o perfil; e a **barra de XP**, sozinha.
No celular, o cartão divide a primeira linha com música e sair, e o XP fica na segunda.

**Alternativa descartada:** um botão "Perfil" na barra de baixo. Ela é do dia a dia, e o cartão já mostra o
que o perfil muda.

## 2026-12-22 — Cardápio na barra, no lugar de Editar

**Problema** (relatado pelo usuário): para ver as receitas era preciso ter um
fogão vazio e abri-lo. E o botão Editar sobrava, porque clicar num móvel já
leva ao modo edição.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Cardápio | Botão na barra abre o mesmo quadro do fogão; o prato escolhido vai para o primeiro fogão livre. Sem fogão livre, só consulta | Uma tela só para aprender e menos cliques para cozinhar (pedido do usuário) |
| Editar | Sai da barra | O móvel clicado já oferece "Mover, girar ou vender" |
| Fogão | O cardápio e o painel do fogão ganham "Mover, girar ou vender" | O clique no fogão cozinha, então ele era o único móvel sem entrada própria para a edição |
| Ordem da barra | Cardápio, Loja, Equipe, Missões, Vizinhos | Do dia a dia da lanchonete para fora: cozinhar, montar, contratar, metas, cidade |

## 2026-12-22 — Botão principal verde

**Decisão** (pedida pelo usuário): o botão principal (`gm-btn-primary`) deixa
de ser terracota e passa a verde em todo o jogo. O terracota se confundia com
o vermelho de vender e descartar, que agora é a única cor de ação destrutiva.

## 2026-12-22 — HUD com a mesma arte da cena

**Problema:** a cena ganhou sprites de contorno grosso e cores chapadas, mas
o HUD seguia com cara de site (cartões brancos, sombras suaves, sem ícones).

**Decisão** (pedida pelo usuário): ícones, molduras, faixa de título, selo de
nível e logo gerados com o Codex, com os sprites aprovados como referência de
estilo. Madeira com miolo de papel para barras, painéis e tooltips; lousa
para o cardápio. O que precisa esticar ou mudar de estado (botões, chips,
barras de progresso) é CSS com o mesmo contorno `#3b2414`, e todo texto é
HTML: nítido, acessível e fácil de traduzir ou rebalancear. Fontes: Fredoka
(títulos, botões, números) e Nunito (texto), servidas pelo próprio app.

**Painéis centralizados** (pedido do usuário): Loja, Missões, Equipe e
Vizinhos saíram da lateral direita para o centro, sobre fundo escurecido. A
Loja virou um quadro de cardápio: uma seção por vez na lateral, itens em
grade com arte grande, preço no próprio botão e saldo sempre à vista. Antes
era uma lista única e longa.

**Como:** classes `gm-*` em `src/shared/theme/game-ui.css`, arte em
`public/ui/`. São classes, e não componentes, para que `kitchen`,
`progression`, `dining` e `identity` usem o mesmo visual sem importar o
`play`. Molduras são 9-slice (`border-image`). O gerador deixa o miolo das
molduras meio transparente; `process-ui.mjs` (em `asset-drafts/`) preenche
com cor chapada.

**Alternativas descartadas:** painéis inteiros como imagem (não acompanham
o conteúdo nem o celular); só CSS (perde os ícones e a madeira).

## 2026-12-21 — A tela explica as mecânicas

**Problema:** jogando, a reputação e os clientes/h mudavam sem explicação.
Uma cadeira longe da mesa não contava como lugar e nada avisava; clientes
perdidos com o balcão vazio derrubavam a reputação sem ligar causa e efeito.

**Revista em 2026-12-22** (pedido do usuário): XP e nível ficam sem card; o
jogador entende jogando.

**Decisão** (pedida pelo usuário): cada número do HUD abre um card "como
funciona" ao passar o mouse ou tocar (fixa com clique, fecha com Esc ou
clique fora), com a conta feita sobre os números do jogador
(`hallBreakdown` do `dining`, `seatedChairIds` do `cafe`). Móveis, barra de
posicionamento, Equipe, receitas e o aviso de sincronização dizem o efeito
de cada coisa (lugar ou não, gargalo garçom/procura, quanto o balcão dura,
lucro e validade da receita, variação de reputação). Os textos leem as
constantes das regras: mudar um número no balanceamento muda a explicação;
o que cada nível libera vem do catálogo, não de texto fixo.

**Alternativas descartadas:** tutorial em passos (só ajuda na primeira vez);
página de ajuda separada (o jogador não sabe que precisa dela).
