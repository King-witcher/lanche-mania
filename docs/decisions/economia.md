# Decisões: Economia e balanceamento

[Índice de decisões](../decisions.md). Mais recente no topo.

## 2026-12-23 — Pratos do nível 10 ao 25: o lucro volta a crescer

**Problema** (levantado pelo usuário): os pratos pareciam melhorar devagar conforme o nível. No XP e nos pratos rápidos,
não; no lucro dos outros dois estilos, sim. A feijoada (nível 10) era a fornada mais lucrativa até o 18, e o baião de
dois (19) e a bacalhoada (25) só somavam 8% e 7%. Nos especiais, torta de limão e pizza pagavam por porção o mesmo que
a panqueca (9).

**Decisão:** só preço e custo mudam. O custo segue em 30% do bruto, menos na feijoada (29%, escolha do usuário). Tempo,
porções, prazo e XP ficam iguais.

| Prato | Nível | Preço | Custo | Lucro por fornada |
|---|---|---|---|---|
| Feijoada | 10 | 8 → 7 | 624 → 526 | 1.456 → 1.294 |
| Pizza | 14 | 12 → 13 | 144 → 156 | 336 → 364 |
| Estrogonofe | 16 | 8 → 9 | 552 → 621 | 1.288 → 1.449 |
| Moqueca | 17 | 14 → 15 | 210 → 225 | 490 → 525 |
| Baião de dois | 19 | 9 → 10 | 675 → 750 | 1.575 → 1.750 |
| Picanha na chapa | 20 | 14 → 16 | 235 → 269 | 549 → 627 |
| Cuscuz paulista | 22 | 10 → 11 | 600 → 660 | 1.400 → 1.540 |
| Bacalhoada | 25 | 10 → 12 | 720 → 864 | 1.680 → 2.016 |

A melhor fornada para quem entra 1× por dia cresce 12% no nível 16, 21% no 19, 15% no 25 e 22% no 28.

**Simulação** (robô, 16 sementes por ritmo, sem vizinhos nem peças de 10 mil ou mais), antes → depois:

| Ritmo | Dias até o nível 30, 10 fogões | Saldo no nível 30, 10 fogões | Dias, até 40 fogões | Saldo, até 40 fogões |
|---|---|---|---|---|
| 1× por dia | 25,0 → 24,9 | 58 → 74 mil | 21,1 → 21,2 | 120 → 150 mil |
| 2× por dia | 16,4 → 16,2 | 74 → 102 mil | 14,8 → 14,8 | 157 → 192 mil |
| A cada 3 h | 11,4 → 11,4 | 122 → 149 mil | 10,6 → 10,5 | 193 → 202 mil |
| A cada 1 h | 9,3 → 9,4 | 115 → 137 mil | 8,3 → 8,4 | 197 → 209 mil |
| A cada 15 min | 7,1 → 7,1 | 97 → 111 mil | 7,2 → 7,2 | 179 → 198 mil |
| 2 h por noite | 13,2 → 13,3 | 61 → 72 mil | 12,2 → 12,1 | 122 → 118 mil |

**Custo aceito:** a feijoada perde 11% do lucro, e quem já a cozinha vai notar. Sobram até 35 mil moedas a mais no
nível 30; as peças de 10 mil ou mais somam 411 mil, então há onde gastar.

| Alternativa descartada | Motivo |
|---|---|
| Manter a feijoada em 8 | O estrogonofe só empataria com ela, e os pratos seguintes teriam de subir mais, com mais moedas sobrando |
| Subir também bolo de chocolate, torta de limão, costela e salmão, e pizza, cuscuz e bacalhoada 1 a mais | Sobrariam até 46 mil moedas a mais no nível 30, sem mudar o ritmo dos níveis |
| Aumentar porções | Daria mais XP e mexeria no ritmo dos níveis, que está bom |

## 2026-12-23 — Todo modelo de fogão rende mais que o simples, e evoluir rende mais

**Problema** (levantado pelo usuário): evoluir um fogão quase nunca compensava, e o modelo caro só
trazia beleza. Substitui efeito, preço e "onde está o bônus" de
[Fogões evoluem em 3 níveis](#2026-12-22--fogões-evoluem-em-3-níveis).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Outros modelos | −10% de tempo e +15% de porções já no nível 1, iguais entre si | Pedido do usuário: um motivo para sair do simples além da beleza. Um modelo melhor que os outros faria do estilo uma desvantagem |
| Fogão simples | Não evolui: é trocado por outro modelo no mesmo lugar | Evoluir um simples seria uma armadilha: 1.500 moedas e ainda pior que um industrial de 450 |
| Preço da troca | O do modelo menos os 100 que a venda do simples devolve | Igual a vender e comprar. Mais caro que isso, a troca no lugar enganaria quem a usa |
| Troca nas missões | Conta para "compre esta peça", não para "compre fogões" | A lição de "Cozinha abastecida" é ter mais fogões, e a troca não acrescenta nenhum |
| Bônus | Nível 2: −10% e +5% → −20% e +30%. Nível 3: −20% e +10% → −30% e +50% | Dividido entre pressa e porções: o tempo ajuda quem está por perto, as porções ajudam também quem entra 1× por dia. ×2 e ×3 porções descartado: nível 30 até 30% mais cedo, e o nível 3 ficava sem uso |
| Ingredientes | O custo acompanha as porções | Com o custo fixo, sobraria cerca do dobro de moedas, e os pratos especiais dominariam |
| Evoluir | 2.500 a 15.000 e 12.000 → 1.500 e 6.000 em todos os modelos | O bônus é igual, então o preço também |
| Decoração | Nível 2: +3 → +6. Nível 3: +2 → +8 | Antes, evoluir todos os fogões trazia de 1 a 2% mais clientes; agora, uns 3% por nível. O 3 soma mais porque a curva desacelera |
| Quantidade | Sem limite e sem preço crescente | O usuário preferiu não ter preço crescente. Limite de 6 a 8 fogões atrasaria o nível 30 em 20 a 40% para quem entra 1× por dia ou a cada 1 h |
| Simples já evoluído | Sai do jogo, sem migração nem reembolso | Pedido do usuário. Ninguém tinha evoluído um fogão em produção (consultado em 2026-12-23), então as chaves nunca foram gravadas lá |

**Simulação** (robô, 24 sementes por ritmo), dias até o nível 30, antes → depois:

| Ritmo | Com 10 fogões | Com ~25 fogões |
|---|---|---|
| 1× por dia | 28,0 → 24,9 | 21,9 → 21,0 |
| 2× por dia | 17,6 → 16,3 | 14,7 → 14,6 |
| A cada 3 h | 13,5 → 11,4 | 10,8 → 10,6 |
| A cada 1 h | 10,6 → 9,4 | 8,5 → 8,4 |
| A cada 15 min | 7,4 → 7,1 | 7,4 → 7,2 |
| 2 h por noite | 15,0 → 13,3 | 11,5 → 11,9 |

**Custo aceito:** outro fogão continua rendendo mais por moeda enquanto faltar comida: paga-se em horas, contra dias da
evolução. Evoluir compensa por espaço e cliques. O nível 3 leva de 3 a 19 dias para se pagar; se ninguém comprar, o
primeiro ajuste é baixar o preço. A venda de um fogão já evoluído devolve menos que antes, porque segue o preço novo.
A arte dos níveis 2 e 3 do simples saiu de `public/`.

**Como:** as chaves `fogao_simples_2` e `fogao_simples_3` saíram do catálogo.

## 2026-12-22 — Pratos rápidos: cada um rende mais que o anterior

**Problema** (levantado pelo usuário): subindo de nível, faltavam pratos rápidos que
valessem mais a pena que os do começo. Por minuto de fogão, a esfiha (nível 12) e o
quindim (15) rendiam menos que o milk-shake (10), e o petit gâteau (27) menos que o churros (21).

**Decisão:** só o tempo no fogo muda; preço, custo, porções e prazo ficam iguais.

| Prato | Nível | Tempo antes → depois | Lucro por minuto de fogão* antes → depois |
|---|---|---|---|
| Pastel de queijo | 6 | 12 → 8 min | 6,7 → 9,9 |
| Empadinha | 8 | 15 → 10 min | 7,0 → 10,4 |
| Milk-shake | 10 | 10 → 9 min | 13,0 → 14,4 |
| Esfiha | 12 | 20 → 11 min | 8,1 → 14,5 |
| Quindim | 15 | 30 → 14 min | 7,3 → 15,4 |
| Bolinho de bacalhau | 18 | 25 → 15 min | 10,9 → 17,9 |
| Banana split | 24 | 20 → 18 min | 17,8 → 19,7 |
| Petit gâteau | 27 | 30 → 20 min | 14,1 → 21,0 |

\* Com 30 s entre uma fornada e outra. Tapioca (6,1) e churros (19,5) não mudam. O teste em
`recipes.test.ts` garante que a ordem continue crescente.

**Simulação** (jogador humano, 12 sementes, 6 e 12 cliques por minuto), em dias até o
nível 30: a cada 5 min, −2 a −6%; a cada 15 min, −1 a −3%; a cada 1 h, igual; a cada 4 h, −0 a
−1%; uma vez por dia (20 min), −5 a −8%; à noite (2 h), −7 a −11%. Nos níveis do meio, uma vez
por dia chega a −13%. Até o nível 10 o ritmo não muda.

**Custo aceito:** quem fica um tempo na lanchonete sobe um pouco mais rápido, porque estoca
mais comida no balcão. Em visitas de até 5 min o suco segue sendo a melhor fornada, e o
café rende mais por minuto de fogão até o nível 18.

| Alternativa descartada | Motivo |
|---|---|
| Cortes maiores (milk-shake 5, banana split 6, petit gâteau 10 min...) | Nível 30 até 21% mais cedo; à noite, ~80% das porções viravam pratos rápidos, com ~40% mais cliques; a banana split superava o petit gâteau |
| Banana split e petit gâteau em 15 min | O petit gâteau superaria os dois anteriores em tempo e lucro; com 18 e 20, o churros segue o mais rápido |
| Milk-shake em 8 min, esfiha em 10 e quindim em 12 | Uma vez por dia, nível 30 10 a 11% mais cedo, e o milk-shake passava a esfiha |
| Mudar só o milk-shake | Em 9 min ele passaria a esfiha de 12; por isso esfiha e quindim perderam 1 min cada |
| Aumentar preço ou porções | Renderia mais em todos os ritmos, não só para quem está por perto |

## 2026-12-22 — Fogões evoluem em 3 níveis

**Problema** (levantado pelo usuário): um fogão mais caro não cozinhava melhor, e
faltava motivo para trocar o simples. Substitui a linha "Efeito no jogo" de
[Peças de luxo do nível 21 ao 30](#2026-12-22--peças-de-luxo-do-nível-21-ao-30), só para os fogões.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Onde está o bônus | No nível, igual em todos os modelos | Se o de gala fosse o mais rápido, montar uma sala retrô ou industrial seria desvantagem |
| Efeito | Nível 2: −10% de tempo e +5% de porções. Nível 3: −20% e +10% | Só tempo não ajuda quem entra 1 ou 2 vezes por dia: o prato já está pronto quando a pessoa volta |
| Prazo do prato | O tempo poupado vai para o prazo de pronto | Sem isso, evoluir faria o prato estragar mais cedo para quem entra uma vez por dia |
| Quando libera | Níveis 13 e 22 do jogador | O plano era 12, mas ele já traz prato, janela, ampliação e garçom; o limite é de 4 novidades por nível |
| Preço | 2.500 e 12.000 no simples. Nos outros, o preço antigo foi dividido entre a compra e a evolução ao nível 2 | O nível 1 ficou mais simples de aparência, e cobrar 25 mil por ele não faria sentido. Os jogadores só tinham o simples: ninguém perdeu nada |
| Chaves | Cada nível é um móvel do catálogo (`fogao_gala`, `fogao_gala_2`, `fogao_gala_3`), e evoluir troca a chave do item | Baú, venda, decoração e visita funcionam sem migração nem coluna nova. Para desafios e missões, todos contam como a peça da loja |
| Cobrança | O pedido leva o nível confirmado | Se a resposta se perde e o jogador toca de novo, o nível seguinte não é cobrado sem ele ver |
| Balcão, mesa e cadeira | Sem níveis | Mesa e cadeira já atraem clientes pela decoração. Limite no balcão puniria quem entra pouco |
| Fogões de evento | Quando vierem, exclusivos só na aparência | Um mais rápido deixaria em desvantagem quem perdeu a data |

**Simulação** (robô, 12 sementes, 7 fogões, todos evoluídos de graça nos níveis 13 e 22, o
caso mais forte), em dias até o nível 30: 1× por dia, 63 (−6%); 2× por dia, 25 (−6%); a cada 3 h,
18 (−13%); a cada 1 h, 12 (−4%); jogando à noite, 16 (−12%). Evoluir 7 fogões simples custa 102 mil.
Outro fogão simples, por 200, ainda costuma render mais enquanto houver espaço.

**Como:** números em `catalog/content/stove-levels.ts`, modelos e preços em
`catalog/content/furniture/stoves.ts`. O vizinho Claude ainda não evolui os dele.

**Arte:** definitiva desde 2026-12-23, no Codex, aprovada pelo usuário (`jobs-fogoes.mjs` e `process-fogoes.mjs`, em
`asset-drafts/_ferramentas/`). O nível 1 tem 2 bocas e acabamento simples; o 2, 4 bocas e o acabamento do modelo; o 3 é o
corpo do 2 com forno aceso e um móvel útil atrás (prateleira, painel ou nicho), no mesmo material. Uma versão do 3 que
redesenhava o corpo e perdia o mármore e os cantos redondos foi descartada a pedido do usuário: confira isso ao refazer.
O corpo dos três níveis tem a mesma altura, para o fogão não encolher ao evoluir. Só o simples nível 1 é mais baixo.

## 2026-12-22 — Cartão fidelidade: o bônus diário melhora a cada cartão e estabiliza

**Problema** (levantado pelo usuário): premiar quem entra todo dia sem mexer no
balanceamento. Na primeira proposta o cartão recomeçava igual, e isso tirava a
vontade de continuar.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Forma | 7 carimbos por cartão, um por dia; tabela no GDD §7 | Meta curta e visível, com um prêmio maior no fim |
| Crescimento | Cada cartão completo melhora o próximo, até o 5º; depois fica no máximo | Pedido do usuário. Recomeçar igual não dava motivo para seguir; crescer sem parar dava 308 a 331 mil moedas e mais de 500 Diamantes até o nível 30 |
| Faltar um dia | O cartão espera; nada zera | Sequência que zera vira obrigação e pune quem mais precisa de motivo para voltar |
| XP | Não dá | É ele que controla o ritmo dos níveis |
| Compensação | Nenhum prêmio do jogo diminuiu | Simulado do nível 9 ao 30, com 8 garçons: 6 mil moedas para quem entra a cada 1 h, 12 a 13 mil a cada 3 h e 32 a 39 mil uma vez por dia (5 a 6% das vendas). O ritmo dos níveis não mudou além da variação normal |
| Diamantes | 10 a 11, 19 a 20 e 46 a 55 nos mesmos ritmos | O jogo dá 81 por outras fontes. É o número a vigiar: a loja só tem 40 em compras, e o resto vai para apressar pratos |
| Presentes | Para depois | Pedem arte nova e simulação |

**Como:** regra em `progression/domain/loyalty.ts`, valores em
`catalog/content/loyalty.ts`, pagamento no `play` com o motivo `daily_stamp`.

## 2026-12-22 — Peças de luxo do nível 21 ao 30

**Problema** (levantado pelo usuário): sobram moedas no fim. Depois da última
ampliação (100 mil, nível 20) a loja não tinha mais nenhuma compra grande em
moedas, e o robô chegava ao nível 30 com 366 a 448 mil, já com o XP novo.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Destino das moedas | 10 peças, uma por nível, de 15 a 50 mil (300 mil ao todo): piso de taco, cafeteira de cobre, fogão esmaltado, azulejo pintado, relógio de pêndulo, piano de armário, porta entalhada, fonte de pedra, piso de mármore e xícara de ouro | Reduzir ganhos ou subir os preços atuais apertaria o começo, que está equilibrado |
| Efeito no jogo | Só visual: decoração de +8 a +21, sempre abaixo da melhor peça em Diamantes do mesmo tipo; o fogão cozinha igual | Um fogão mais rápido mexeria no ritmo recém-ajustado |
| Pisos e paredes | Ganham textura opcional (`visual.texture`): imagem de 512×512 que se repete, 2×2 casas no piso e 2 casas na parede | Só com duas cores, o taco de 15 mil pareceria o piso de madeira de 300 moedas |
| Montagem das texturas | O Codex desenha a peça (taco, azulejo, placa de mármore) e o script monta a repetição | Pedir a textura pronta ao gerador deixa emenda visível |

**Efeito** (mesmo robô): compra quase tudo no nível em que libera ou no seguinte e
chega ao nível 30 com ~50 a 150 mil, já descontada a última peça.

## 2026-12-22 — Grãos de Ouro viram Diamantes

**Problema** (relatado pelo usuário): comprou a Jukebox (8 Grãos de Ouro) sem
perceber que não era em moedas. Os dois ícones eram redondos e dourados, e o
nome da moeda especial também falava em ouro.

**Decisão:** a moeda comum é toda dourada, com a xícara só em relevo, e a
especial é um **diamante azul**, chamado "Diamante". As duas se distinguem por
forma, cor e nome. No código e no banco continua `premium`; saldos, preços e
regras não mudam. Entradas antigas deste registro mantêm o nome da época.

**Alternativas descartadas:** só trocar o desenho e manter "Grãos de Ouro" (o
nome não combinaria com o símbolo); moeda lisa, sem xícara (perde a identidade).

## 2026-12-22 — Progressão roteirizada, receitas com estilo e economia revista

**Problema** (relatado pelo usuário): o balcão extra liberava no nível 2, muito
antes de fazer falta, e dava para gastar as moedas nele cedo (os dois
jogadores de casa compraram 3). Cada nível tinha uma receita que valia mais
que todas. A simulação (skill `balance-economy`) mostrou mais: a missão do
garçom vinha antes do nível que libera a vaga, não havia receita nova depois
do nível 10, e quem entrava a cada hora ia do nível 10 ao 30 em pouco mais de
2 dias.

**Decisão:**

- **Uma novidade por nível.** Decoração 1 → 2, balcão 2 → 4, fogão 3 → 5,
  primeira ampliação 3 → 6 (as seguintes: 6 → 9 e 10 → 12). O nível só é
  checado na compra: quem já tem, fica.
- **Missões viram roteiro**: 9 → 30, cada uma com a lição ("por que isso
  ajuda"), na ordem do catálogo. O campo `requires` saiu: a próxima é a
  primeira não resgatada, então dá para inserir ou reordenar sem prender
  quem já jogava. O cartão da missão mostra o próximo passo. O terceiro
  garçom só é pedido depois das 14 cadeiras, quando a procura passa de 80/h.
- **Receitas 10 → 32, em três estilos** (rápido, especial, para render). Especial
  paga mais por porção e rende pouco; para render dá mais porções e XP. Sem
  regra nova: o XP segue 1 por porção vendida. As receitas antigas também
  mudaram de porções, preço ou tempo para caber nos estilos.
- **Curva de XP** `8 × (N² − 1)` → `8 × (N² − 1) + 8 × max(0, N − 4)³`. Até o
  nível 4 nada muda. A migração `rescale_xp_to_new_curve` leva o XP de quem já
  joga ao mesmo ponto do nível; ninguém perde nível.
- **Preços**: garçom `200 × n` → `200 × n²`; ampliações 3 mil / 8 mil / 20 mil /
  45 mil → 4 mil / 12 mil / 40 mil / 100 mil. Fogão industrial (era 6× o preço
  do simples por +1 de decoração): 1.200 → 900 e +5. Balcão de mármore: +2 → +4.

**Efeito** (robô que joga quase perfeito, 8 h de sono; um jogador real é mais
lento):

| Ritmo | nível 5 | nível 10 | nível 15 | nível 20 |
|---|---|---|---|---|
| A cada 1 h, antes | 7 h | 22 h | 30 h | 46 h |
| A cada 1 h, depois | 6 h | 38 h | 5,5 d | 14 d |
| A cada 4 h, antes | 38 h | 70 h | 86 h | 4,6 d |
| A cada 4 h, depois | 26 h | 74 h | 7 d | 14 d |

Em cada nível simulado, de 3 a 7 receitas são a melhor escolha em alguma
situação (volta em 15 min, 1 h, 4 h ou 10 h; moedas ou XP), e todas as 32 são
a melhor em pelo menos uma.

**Custo aceito:** o saldo de quem joga muito sobe. No 14º dia o robô tem ~200
mil moedas (antes ~100 mil), com a última ampliação, de 100 mil, ainda por
comprar.

**Alternativas descartadas:** XP diferente por receita (uma regra a mais, e o
número de porções já separa moedas de XP); balcão no nível 3 (o nível já
apresenta o garçom); encarecer o balcão em vez de adiar (não ensina nada).

## 2026-12-22 — Balanceamento: começo mais rápido

**Problema** (skill `balance-economy`): no início o gargalo é o salão. Com 4
lugares e reputação 50 chegam ~16 clientes/h, ou ~32 moedas/h brutas a 2 por
porção, e uma cadeira levava quase 7 h para se pagar. Quem gastava as moedas
iniciais em balcões e fogão ficava sem caixa para comprar lugares.

**Decisão** (escolhida pelo usuário):

| Item | Antes → depois |
|---|---|
| Café coado (por porção) | 2 → 3 |
| Cadeira de madeira | 40 → 25 |
| Mesa quadrada | 80 → 50 |
| Balcão de madeira | 150 → 100 |

O café passa a custar ~17% do bruto, exceção consciente à regra de ~30%.

**Efeito** (simulação de 14 dias, visita a cada 15 min, jogador que já gastou
as moedas iniciais; ignora vizinhos): 8 lugares em 2,5 h → 1,3 h; 16 lugares
em 7,3 h → 3,5 h; 1ª ampliação em 8,3 h → 6,3 h; nível 15 em 15,4 h → 14,3 h;
saldo final 97 mil → 98 mil. Com ~5 visitas por dia e sem caixa o ganho é
pequeno: ali falta comida no balcão, não dinheiro por porção.

**Alternativa descartada:** aumentar também pão de queijo, brigadeiro e misto
quente. São pratos rápidos que seguem valendo a pena no fim do jogo: o saldo
final de quem joga muito iria a ~177 mil.

## 2026-12-21 — Balanceamento: receitas iniciais e custos

**Problema** (skill `balance-economy`, 2 fogões, 4 lugares, 1 garçom):
com check-in a cada 4 h, todas as receitas dos níveis 1–2 estragavam
(freshMs de 30 min a 3 h) e o jogador casual não subia do nível 1. Custos de
40–50% do bruto deixavam o lucro apertado quando o salão é o gargalo; jogando
ativo, o nível 15 chegava em ~28 h.

**Decisão** (escolhida pelo usuário: alongar e reequilibrar):

| Receita | freshMs antes → depois | custo antes → depois |
|---|---|---|
| Café coado | 30 min → 4 h | 5 → 5 |
| Pão de queijo | 1 h → 6 h | 20 → 12 |
| Brigadeiro | 2 h → 8 h | 30 → 22 |
| Misto quente | 3 h → 10 h | 40 → 27 |
| Bolo de cenoura | 6 h → 12 h | 80 → 60 |
| Coxinha | 8 h → 16 h | 120 → 90 |
| Pudim | 12 h → 18 h | 150 → 110 |
| Lasanha | 16 h → 1 d | 250 → 170 |
| Torta de limão | 1 d → 1 d | 300 → 220 |
| Feijoada | 2 d → 2 d | 450 → 380 |

- Custo ≈ 30% do bruto em todas as receitas.
- Curva de XP `5 × (N² − 1)` → `8 × (N² − 1)`.

**Efeito:** check-in de 4 h: nenhuma receita estraga, 8–83 moedas/h;
check-in noturno de 10 h: do misto quente para cima nada estraga; jogando
ativo (a cada 15 min), nível 15 em ~45 h (antes ~28 h); check-in de 4 h,
nível 15 em ~8 dias.

**Alternativa descartada:** manter fiel ao gênero (receitas curtas só para
quem joga ativo).
