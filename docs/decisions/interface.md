# Decisões: Interface

[Índice de decisões](../decisions.md). Mais recente no topo.

## 2026-12-23 — Notas de versão em um modal ao abrir o jogo

**Pedido do usuário:** contar ao jogador as mudanças que interessam a ele, desde a última versão que viu.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Notas | Um arquivo Markdown por mudança em `patch-notes/`, escrito junto com a mudança | Vários agentes trabalham na mesma pasta: um arquivo único daria conflito. E quem fez a mudança é quem melhor a explica |
| Versão | A skill `commit-releases` transforma as notas em uma entrada de `RELEASES`, no catálogo, e apaga os arquivos | Conteúdo tipado e testado, com a arte dos pratos e móveis. Ler Markdown no jogo descartado: pediria um interpretador e arquivos a mais no deploy |
| Número | 1, 2, 3... | Só precisa dizer o que vem depois do quê |
| Última vista | Por navegador, como os parabéns de nível | Sem tabela nem ação novas. Custo aceito: quem joga em dois aparelhos vê a mesma nota em cada um |
| Quem vê o quê | Tudo desde a última vista; em um navegador novo, só a versão atual; quem está começando, nada | Para quem chega hoje, tudo é novo |

## 2026-12-23 — Cards de moedas, diamantes, reputação e pratos mais curtos

Pedidos do usuário.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Moedas e Diamantes | Uma frase cada, com a principal forma de ganhar | As outras se descobrem jogando |
| Reputação | Só quem avalia bem e quem avalia mal | Fechar antes de sair e quanto a comida dura já estão no card da porta |
| Tooltip do prato | Só linhas de número: porções, preço por porção, lucro, em quanto tempo vende e prazo no fogão | "Vendido inteiro" e XP já estão no card |
| Modo de fazer | Sai da tela. Substitui essa linha de [Sem etapas de preparo](salao.md#2026-12-23--sem-etapas-de-preparo-escolheu-já-cozinha) | Texto demais. `prepSteps` fica no catálogo, caso o preparo volte |

## 2026-12-23 — Card de clientes/h com dois tempos, sem dicas

Pedido do usuário. Substitui as dicas desse card, de [A tela explica as mecânicas](#2026-12-21--a-tela-explica-as-mecânicas).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Dicas | Saem todas, inclusive os avisos de cadeira e de garçom | Texto demais. Os avisos continuam na cadeira clicada, no editor e em Equipe |
| Comida no balcão | Quanto dura, em minutos inteiros e com "~" | É estimativa pelo movimento normal e só muda quando uma porção sai: com segundos, a contagem voltaria a cada sincronização |
| Próximo prato | Quanto falta para haver um prato a levar do fogão ao balcão; "Pronto!" quando já há | É a próxima vez que o jogo precisa do jogador. Prato pronto sem balcão livre não conta |

## 2026-12-23 — "XP em dobro" vira "Boost de XP"

**Decisão** (pedida pelo usuário): o nome na tela e no GDD passa a ser **Boost de XP**, com dois chevrons verdes para cima no ícone,
o sinal mais comum de "aumento". As decisões antigas ficam com o nome da época.

**Alternativa descartada:** seta com um chevron embaixo. Pequena, parece o ícone de XP, que já é uma seta.

## 2026-12-23 — A loja mostra quanto a peça vale, sem comparar

**Decisão** (pedida pelo usuário): todo card mostra a nota da própria peça, sem sinal. Piso, parede e porta deixam de mostrar a
diferença para o que está em uso, o que substitui essa parte de
[Enfeite nunca tira pontos](decoracao.md#2026-12-22--enfeite-nunca-tira-pontos-e-a-loja-mostra-a-nota-da-peça).
Enfeite que já tem 4 iguais na sala mostra a nota apagada, e a tooltip explica.

## 2026-12-23 — Topo sem molduras, tela cheia e menos texto na loja

Pedidos do usuário. Substitui o cartão da lanchonete e o quadro da barra de XP de
[Topo sem o logo](#2026-12-23--topo-sem-o-logo-cartão-da-lanchonete-e-xp-à-parte).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| XP | Barra solta sobre a cena, com o selo do nível na ponta e os números dentro | Uma moldura só para ela pesava |
| Nome da lanchonete | Texto contornado em cima da barra de XP, sem clique | Aparece sem parecer um botão |
| Perfil | Abre pelo avatar, no canto direito. "Sair" foi para dentro dele | Mudar nome e sair são raros e não merecem espaço fixo |
| Tela cheia | Botão entre Música e o avatar, também na visita. Some onde o navegador não permite (iPhone) | Botão que não faz nada confunde |
| Celular | Topo em 2 linhas, reputação com uma estrela, e o cartão da missão começa recolhido | Eram 4 linhas, e o cartão cobria os fogões |
| Card da loja | Só nome, pontos e preço. Coleção, tamanho e conjuntos vão para a tooltip, a mesma do cardápio (mouse em cima ou "i") | Texto demais em cada item |
| Descrições | Uma ou duas frases por aba; fogões, balcões e ampliação ficam sem | O resto se descobre jogando |
| Pontos de decoração | Ícone próprio, uma flor, na loja, no móvel clicado e no card de clientes/h | Antes não havia ícone: o card de clientes/h usava o desenho do vaso, que é um item à venda |

## 2026-12-23 — Loja com 7 seções, e os tipos em abas

**Problema** (levantado pelo usuário): a loja tinha 13 seções no mesmo nível, quase todas com 3 cards no nível 10.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Grupos | Cozinha, Mesas e cadeiras, Enfeites e Reforma, com os tipos em abas | Junta o que se compra junto ou segue a mesma regra. Uma lista só por grupo descartada: cada tipo tem sua explicação, e Enfeites teria 24 cards seguidos |
| Reforma | Pisos, Paredes, Portas e Ampliação, com a Ampliação por último | É o que muda a lanchonete em si. A Ampliação é um card só, quase sempre bloqueado ou já comprado; quando é novidade ou missão, a seção abre nela |
| Sozinhas | Coleções, XP em dobro e Baú | Coleções mostra as mesmas peças por outro critério, e o XP não tem a ver com a sala. O Baú não vende nada: fica no fim, separado |
| Ícones | Um por seção, feitos no Codex | Com poucas seções, dá para achar pelo desenho. No celular, viram uma grade de 4 colunas |

**Custo aceito:** um clique a mais para alguns tipos.

**Em aberto:** tirar o Baú da loja.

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
