# Decisões: Progressão

[Índice de decisões](../decisions.md). Mais recente no topo.

## 2026-12-22 — Desafios do dia, metas com prazo e missões especiais

**Problema** (levantado pelo usuário): as missões acabam, e com elas parte da renda e do gosto de ter um objetivo. Entre os
níveis 20 e 30 não havia nenhuma.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Quando | Só depois das 24 missões que ensinam (`LESSONS`), que seguem iguais | Pedido do usuário. Antes disso, mais objetivos competiriam com as lições |
| Tipos | 3 desafios por dia, 1 meta de alguns dias por vez e missões lançadas à mão com data | Pedido do usuário. Missão relâmpago descartada: quem não está online perde, e há pratos de horas |
| Tamanho | Pelo nível, em horas de salão cheio: 1, 4, 10 e 20 | Pelo salão real, bastaria tirar cadeiras para facilitar |
| Variedade | 23 modelos em 6 temas; os três do dia nunca são do mesmo tema | Pedido do usuário: não ficar só em vender e juntar moedas. O tema é sorteado antes do prato, senão os que têm muitos pratos tomariam todos os dias |
| Contagem | Só o que acontece com o desafio aberto. A troca espera o jogador entrar | As vendas da noite contam, e nada vence sem ele ver |
| Tempo de fogão | Prato pedido leva até 30 min no fácil, 4 h no médio, 8 h no difícil e 12 h na meta | O fácil precisa caber em uma visita só |
| Contra atalhos | "Pratos diferentes" só conta os de 1 h ou mais; do médio em diante, "prepare X" pede um mínimo de horas de fogão; 1 visita a vizinho por dia; a linha sorteada tem pelo menos 2 peças por comprar | Sem isso, alguns minutos ou esvaziar o baú pagariam 5 Diamantes |
| "Clientes seguidos" | Recomeça quando alguém sai sem comer | "No máximo 5 podem ir embora" descartado: passando do limite, o dia estaria perdido |
| Prêmio | Moedas no desafio do dia; Diamantes só na meta com prazo (5) e nas especiais. Nunca XP | Cada tipo tem seu papel. São ~4 Diamantes por semana, além dos 13 do cartão. Substitui a ideia de 2 Diamantes por nível a partir do 21 |
| Intervalo | 2 dias depois do **prazo** da meta anterior | Contando da conclusão, quem termina no 1º dia ganharia Diamantes muito mais rápido |
| Metas longas | 4 missões novas entre os níveis 20 e 30: 25 mil moedas e 14 Diamantes no total | O trecho estava vazio |
| Tela | Seções "Hoje" e "Mais", com aviso em cada uma | Pedido do usuário. "Até domingo" descartado: o prazo não é preso à semana |
| Lançar especial | Uma entrada em `special-challenges.ts` | Tela de administração descartada por ora: são poucos lançamentos |

**Simulado** (só as vendas de um dia, sem o tempo de cozinhar o prato pedido; do nível 6 ao 30, nos ritmos de 1 h, 4 h, 2× e 1× por dia): as vendas do fácil, do médio e da meta de 5 dias
cabem em todos os ritmos; o difícil pede mais de uma visita por dia. Os prêmios somam 2 a 5% das vendas para quem entra a cada
4 h ou menos, 4 a 7% para 2× por dia e 7 a 15% para 1× por dia.

**Como:** sorteio e contagem em `progression/domain/challenges/`, conteúdo em `catalog/content/challenges.ts`, tabela
`progression.challenges`, pagamento no `play` com o motivo `challenge_reward`.

## 2026-12-22 — Até 3 missões em andamento

**Problema** (relatado pelo usuário): ao resgatar uma missão, várias outras
apareciam prontas, uma atrás da outra. O progresso conta desde o começo, mas só
uma missão abria por vez: as seguintes eram cumpridas sem o jogador ver.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Quantas | Até 3 em andamento (`MISSION_SLOTS`). As concluídas esperam o resgate sem ocupar vaga | Pedido do usuário. Substitui "uma por vez" |
| Começo | Só a primeira missão fica sozinha, até o resgate | Ensina o ciclo inteiro. Descartado: uma por vez em todo o nível 1. "Sirva 10 clientes" leva ~37 min com 4 cadeiras e 3 estrelas, e o jogador ficaria sem nada para fazer |
| Nível | A fila para na primeira missão que o nível não permite | Com 3 vagas fixas, "Contrate mais um garçom" (nível 3) apareceria no 2. Pular para as seguintes tiraria as lições de ordem |
| Guia | Segue uma missão só: a primeira em que há algo a fazer | Seguir sempre a primeira deixaria o guia parado em "Sirva 10 clientes" |
| Resgate | "Resgatar tudo" no cartão e no painel | Depois de uma ausência, várias ainda podem se completar juntas |

**Balanceamento:** nenhum número mudou. As recompensas são as mesmas, só chegam
um pouco antes; até "Ficou pequeno" (nível 6) somam 2.590 moedas e 110 XP. Não
foi simulado.

## 2026-12-22 — Pratos mais avançados dão mais XP

**Problema** (levantado pelo usuário): com 1 XP por porção, a progressão arrasta
no fim. O salão para de crescer perto do nível 15 (6 garçons × 40 = 240
clientes/h), mas o XP por nível segue subindo: com o salão sempre no máximo, do
15 ao 16 são ~14 h e do 29 ao 30, ~67 h.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| XP por porção | 1 → 1, 2 ou 3, para pratos dos níveis 1–10, 11–20 e 21–30 (`xpPerServing`). Substitui "XP diferente por receita" descartado em 2026-12-22 (progressão roteirizada) | O número de porções só separa moedas de XP enquanto falta comida; com o salão no teto, só o prato pode render mais |
| Especiais com 2 XP | Descartado | Já pagam mais por porção: enfraquece a escolha entre moedas e XP |
| Pratos focados em XP (2 XP, preço 40% menor) | Descartado por ora | No fim sobram moedas, então o preço menor não pesa: para quem prioriza XP, o cuscuz paulista vira ~60% das porções |
| Vizinhos | Segue 1 XP por porção para cada lado, seja qual for o prato | O apetite limita porções; o XP da visita não deve depender do cardápio do dono |

**Efeito** (robô quase perfeito, 8 h de sono, sem XP de missões nem limite de
balcões; serve para comparar, não para prever):

| Ritmo | nível 10 | nível 20 | nível 30 |
|---|---|---|---|
| A cada 1 h | 1,2 d (igual) | 7,5 → 5,0 d | 27 → 12 d |
| A cada 4 h | 3,0 d (igual) | 14 → 9,3 d | 38 → 18 d |

## 2026-12-22 — Desbloqueios espalhados até o nível 30 e parabéns ao subir

**Problema** (relatado pelo usuário): no nível 10 quase tudo já estava liberado
(26 das 32 receitas), com 4 a 7 novidades por nível do 2 ao 9 e níveis vazios
depois. Subir de nível só mostrava dois avisos de texto.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Ritmo | 2 receitas por nível do 2 ao 10, 1 por nível do 11 ao 30; no máximo 4 novidades por nível, contando a loja | Não sobrecarregar quem sobe rápido e ter sempre algo novo até o fim |
| Receitas | 32 → 41: bolinho de bacalhau, baião de dois, churros, cuscuz paulista, banana split, camarão na moranga, petit gâteau, costela assada e salmão ao maracujá (níveis 18 a 29). Bolo de festa: nível 20 → 30 | Os níveis altos não tinham novidade |
| Números | Bolo de fubá: 90 × 4 em 3 h → 100 × 6 em 5 h. Bobó: 64 × 15 → 72 × 18. Bolo de festa: 120 × 21 → 140 × 24 | Continuarem úteis no nível novo; na simulação, toda receita é a melhor em alguma situação |
| Loja | Fogão industrial 9 → 10, cadeira estofada 5 → 10, estante 6 → 8, aquário 9 → 13, parede listrada 3 → 7, ladrilho 5 → 13, tijolinhos 6 → 16; portas vermelha 8 → 11, retrô 11 → 14, vitral 14 → 17, gala 18 → 22 | Preencher níveis vazios. Quem já comprou, fica |
| Missões | "Prato especial" pede brigadeiro (era açaí, agora no nível 4). Novas: chegar aos níveis 15 e 30 | O caminho não pode pedir o que ainda não liberou |
| Receita que mudou de nível | Volta a ficar bloqueada para quem está abaixo do nível novo | Nenhum dos dois jogadores perde um prato que já serviu; regra de exceção descartada |
| Parabéns | Janela única, com uma linha para o cardápio e outra para a loja, e "+N" no excesso | Lista completa polui; aviso de texto passa despercebido |

**Efeito** (robô simplificado, 8 h de sono): o ritmo quase não muda. A cada 1 h,
nível 10 em 2,1 dias e nível 20 em 9,9 dias, iguais a antes; a cada 4 h, nível 10
em 3,6 → 4,0 dias e nível 20 em 17 dias.

## 2026-12-22 — Missão conta o que já foi feito

**Problema:** a missão só contava o que acontecia depois de abrir. Quem se
adiantava comprava de novo (2 vasos comprados antes de "Ambiente agradável"
não valiam), e o melhor era esperar a missão pedir.

**Decisão** (pedida pelo usuário): todas as missões contam o total desde o
começo do jogo. A corrente, o resgate manual e as recompensas não mudam.

**Como:** `progression.event_tallies` soma todos os eventos, com ou sem missão
ativa. A migração recuperou o histórico de quem já jogava; nos pratos é uma
aproximação, porque o extrato guarda os iniciados, não os servidos.

**Custo aceito:** missões de volume ("Sirva 100 clientes") podem abrir já
concluídas: viram marcos da lanchonete.

**Alternativa descartada:** olhar só o que existe agora na lanchonete (quantas
decorações há): não serve para pratos e clientes, e vender um móvel mudaria a
conta.

## 2026-12-22 — Balcão e fogão extras liberam por nível

**Problema:** no nível 1 dava para gastar as moedas iniciais em balcões e
fogão, que não aumentam a renda quando o gargalo é o salão. A missão "Mais
lugares" pedia uma mesa, que sozinha não cria lugar.

**Decisão** (escolhida pelo usuário):

- Balcão de madeira: nível 1 → 2 (quando chegam brigadeiro e misto quente, e
  um segundo prato no balcão passa a fazer diferença).
- Fogão simples: nível 1 → 3 (junto com o segundo garçom).
- O último balcão e o último fogão não podem ser vendidos: com a trava, quem
  vendesse o único balcão no nível 1 ficaria sem lugares e sem como comprar
  outro.
- Missão "Mais lugares": comprar 1 mesa → comprar 2 cadeiras (as 2 mesas
  iniciais ainda aceitam 4). A chave e a recompensa não mudam.

O nível só é checado na compra: quem já tem balcão ou fogão extra fica com ele.

**Alternativa descartada:** manter tudo liberado no nível 1 e confiar só nas
explicações da tela.

## 2026-12-21 — XP por cliente atendido, não por prato

**Problema** (skill `balance-economy`, simulação minuto a minuto com moedas,
reputação e 8 h de sono, 4 lugares): o XP vinha só de pôr o prato no balcão
(`recipe.xp`), então cliente satisfeito não dava XP e o ritmo era ditado pelo
salão a 0,10–0,64 XP por cliente. Entrando a cada 1 h: nível 2 em ~15 h,
nível 10 em ~10,5 dias. E como o balcão não tem limite nem estraga, fazer
café coado sem parar levava ao nível 10 em ~20 h (12× mais rápido que jogar
normal).

**Decisão** (escolhida pelo usuário): cada cliente que come dá
`XP_PER_CUSTOMER_SERVED = 1` XP (creditado no `syncWorld`, inclusive
offline); servir no balcão não dá XP e o campo `xp` das receitas saiu do
catálogo. Curva de níveis mantida: `8 × (N² − 1)`.

| Ritmo (4 lugares) | antes: nível 2 / 3 / 10 | depois: nível 2 / 3 / 10 / 20 |
|---|---|---|
| Entra a cada 1 h | 15 h / 2 d / 10,5 d | 3,3 h / 6,6 h / 4,2 d / 14 d |
| Entra a cada 4 h | 36 h / 3,5 d / 15,5 d | 6 h / 12 h / 6,3 d / 17 d |
| Ativo (15 min), café sem parar | 1 h / 2,3 h / 20 h | 1,7 h / 4 h / 35 h / 5,5 d |

Lugares viram alavanca de nível, não só de moedas: com 8 lugares e entradas
a cada 4 h, o nível 10 chega em ~4,6 dias.

**Alternativas descartadas:** XP do prato ×3 (mantém o truque do café e o
cliente continua sem dar XP); curva ×1,5 junto com XP por cliente (fica
para depois de jogar, se o ritmo parecer rápido).
