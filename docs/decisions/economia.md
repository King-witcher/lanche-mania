# Decisões: Economia e balanceamento

[Índice de decisões](../decisions.md). Mais recente no topo.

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
