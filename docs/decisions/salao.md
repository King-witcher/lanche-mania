# Decisões: Salão, cozinha e popularidade

[Índice de decisões](../decisions.md). Mais recente no topo.

## 2026-12-28 — O prato pronto não estraga mais

**Decisão do usuário:** livrar os jogadores do prazo, para poderem voltar quando quiserem. Substitui "Prato estragando" da
[rodada inicial](fundacao.md#2026-12-21--rodada-inicial) e as 30 h de "Pratos para render" em
[Reputação em estrelas](#2026-12-22--reputação-em-estrelas-e-jogo-viável-uma-vez-por-dia).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Prato pronto | Espera no fogão o tempo que for, como já esperava no balcão | Demorar já custa: o fogão para, o balcão esvazia e a nota cai. Perder a fornada era um segundo castigo, e caía em quem joga menos: os 21 pratos rápidos e 13 dos 23 especiais estragavam em menos de 24 h |
| Meio-termo | Nenhum | Prato que esfria e vale menos descartado: a mesma complexidade, e ainda pune quem se ausenta |
| Balanceamento | Preços, tempos, porções e XP não mudam | Veja a conta abaixo |
| Fogão evoluído e poção | Só poupam tempo: não há mais prazo para aumentar | O prazo era o que compensava ficar pronto mais cedo |
| Ajudar o vizinho | Só a sujeira e a louça. Sai a limpeza do fogão, com o "Limpar" na cena | Não há mais o que limpar no fogão. O limite de 12 ajudas fica |
| Relógio e despedida | Dois horários em vez de três. Vermelho só sem comida no balcão ou com prato sem balcão livre | O terceiro era até quando nada estragava |
| Banco | `stoves.spoils_at` fica, sem uso; o check deixa de exigi-la. O que já tinha estragado volta a estar pronto | A versão no ar ainda a lê até o próximo deploy |

**Conta:** a melhor fornada de cada estilo, em moedas e em XP, nos níveis 3, 6, 10, 15, 25, 40 e 52, para quem volta a cada 4, 8, 12, 24
e 48 h. O estilo que mais rende é o mesmo com e sem o prazo. A exceção é quem volta a cada 48 h nos níveis 3 e 6: antes perdia tudo.
Fora da conta: o limite de clientes do salão e o ritmo de progressão completo.

## 2026-12-28 — Pratos de Natal, só durante o evento

**Pedido do usuário:** o jogo merecia receitas de Natal. Ele escolheu três, e só enquanto o evento dura.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Quantos | Três: panetone (nível 7), peru de Natal (18) e tronco de Natal (36) | Uma por faixa do jogo. Uma só descartada: barata, quem está na frente ignora; cara, quem começou não vê |
| Até quando | Só vão ao fogo com o evento aberto, e voltam com ele | Dá graça à data. Pratos o ano todo descartados: a rabanada já é assim |
| Fim do evento | O que está no fogão ou no balcão continua valendo | Ninguém perde uma fornada por causa do relógio |
| Vantagem | Nenhuma além de um prato a mais na variedade, com os números de um prato comum do nível | Quem perde a data não pode ficar para trás |
| Prato rápido | Nenhum | A rabanada, no cardápio de sempre, já é rápida e de Natal |
| Fãs e desafios | Fora dos favoritos e dos desafios que pedem um prato certo | Sumiriam depois. Trocar o favorito de alguém por um prato de 15 dias descartado |
| Cardápio | No topo, com o símbolo e o último dia no lugar do nível | Prato de nível 7 ficaria no fim da lista de quem está no 40 |

## 2026-12-25 — A nota da casa mede o cardápio, e a lanchonete não fecha mais

**Problema** (levantado pelo usuário): todo mundo cravava 5 estrelas e nunca mais caía. A nota só media se havia comida, e agendar o fechamento, um clique grátis,
resolvia isso para sempre. Ela fazia o mesmo que a decoração (trazer clientes) sem pedir nada, e o jogador repetia sempre o prato que mais compensa.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| O que a nota mede | A variedade: quantos pratos diferentes há no balcão. 3 estrelas com um, 3,5 com 2, 4 com 3, 4,5 com 6 e 5 com 10 | Aprovado pelo usuário: um cardápio variado é mais bonito e dá liberdade de cozinhar por gosto. Exigir salgado, doce e bebida descartado: quem entra pouco ficaria entre 3,0 e 3,8, porque as bebidas acabam rápido. Limpeza ou rapidez descartadas: exigem presença |
| Esforço crescente | Cada degrau pede mais pratos que o anterior, e vale mais: +5%, +12%, +25% e +50% de popularidade | Pedido do usuário: meia estrela por prato, e 5 com cinco pratos, era pouco para uma nota máxima. Os prêmios são perto do que custa cozinhar os pratos a mais (5 pratos rendem 85% do melhor sozinho; 10, 65%), senão a nota viraria obrigação ou enfeite. 1, 2, 4, 7 e 11 pratos descartado: quem varia por gosto e entra 1 ou 2× por dia ficaria em 3,8 |
| Média | Por tempo atendendo: das últimas 6 horas para subir e das últimas 24 para cair. Substitui a média de 250 clientes | Por cliente, um salão de 600 por hora esquecia um dia bom em 25 minutos, e quem entra 1× por dia via sempre 3 estrelas ao abrir o jogo. Caindo também em 6 h, uma noite com o último prato sozinho custava mais nota que o balcão vazio |
| Popularidade | Nota × decoração × conforto. Metade traz clientes; a outra é a gorjeta, em moedas e XP | Ideia do usuário. Cada fonte pede uma coisa: variar, enfeitar, investir. Uma nota só para tudo descartada: um dia de cardápio fraco levaria parte do que o jogador ganhou decorando |
| Fechar a lanchonete | Sai, com o agendamento, a volta do movimento em 30 min e o aviso de nota perdida. Sem comida, ninguém vem, e a nota fica como estava. Substitui [Fechar a lanchonete](#2026-12-22--fechar-a-lanchonete-ao-reabrir-o-movimento-volta-em-30-min), [Fechar quando a comida acabar](#2026-12-23--fechar-quando-a-comida-acabar) e [Balcão vazio tira até 2 estrelas](#2026-12-23--balcão-vazio-tira-até-2-estrelas-e-aí-a-lanchonete-fecha) | Pedido do usuário: resolvia um problema e trazia outro. O custo de deixar acabar já é não vender |
| Porta | Mostra "Já volto" sem comida no balcão | Quem olha precisa entender por que ninguém vem |
| Aurora | Vem com 4 estrelas ou mais por 6 horas atendendo (era 5,0). Sem comida, a conta só para | O 5,0 agora é raro. Com 4,5, quem varia por gosto e entra 1 ou 2× por dia nunca a veria; com 4, ela segue vindo umas 10 vezes por mês para quem varia |
| Missões | "Antes de sair" dá lugar a "Tem para todo gosto" (3 pratos no balcão); "Cinco estrelas" vira "Casa bem falada" (nota 4); "Nota máxima" (5 estrelas), depois do nível 20, paga 5 Diamantes | Ensinam a regra nova no mesmo ponto do caminho, e a nota mais difícil ganha uma meta |
| Desafios | "Clientes seguidos" vira "clientes com 3 a 6 pratos no balcão" | Ninguém mais vai embora sem comer |
| Aba "Para variar" no Cardápio | Só os pratos que não estão no balcão nem no fogão | Achar dez pratos diferentes não pode ser a parte chata |
| Movimento de base | 5 clientes por hora por lugar, agora com 3 estrelas (era com 4) | A primeira hora fica igual à de antes. Com 4,6, quem repete um prato perderia de 15% a 30% da renda de um dia para o outro. A inauguração está em [O ritmo de cada nível](progressao.md#2026-12-25--o-ritmo-de-cada-nível) |
| Falas de balcão vazio | Viram falas de quando só há um prato | É o jeito de os clientes contarem o que a nota mede |

**Ritmo**, em vidas simuladas do primeiro dia ao nível 52, com o catálogo e as regras do jogo. Dias até lá, antes → agora:

| Quem joga | De hora em hora | A cada 3 h | 2× por dia | 1× por dia | 2 h por noite | Só no fim de semana |
|---|---|---|---|---|---|---|
| Calculando tudo | 16 → 16 | 17 → 17 | 21 → 21 | 32 → 30 | 25 → 22 | 49 → 49 |
| Repetindo o prato que mais rende | 17 → 19 | 17 → 19 | 22 → 22 | 37 → 30 | 25 → 24 | 56 → 56 |
| Variando por gosto | 26 → 21 | 27 → 23 | 42 → 37 | 71 → 61 | 42 → 34 | 119 → 92 |
| Distraído (falta, esquece o balcão vazio, compra sem pensar) | 33 → 24 | 41 → 31 | 76 → 51 | 152 → 120 | 107 → 80 | 168 → 120 |
| Sem nunca decorar | 27 → 30 | 26 → 29 | 28 → 30 | 40 → 40 | 32 → 34 | 71 → 77 |

Na mesma sala cheia, de um dia para o outro: com um prato no balcão, a renda cai uns 15%; com três a seis, fica quase igual; com dez, sobe uns 25%, e cozinhar dez custa quase isso.
Na média, 8% menos dias, quase tudo de quem joga por gosto ou se distrai: quem calcula tudo leva o mesmo de antes se entra bastante, e uns 10% menos se entra 1× por dia. Outra simulação, escrita à parte,
chegou à mesma direção (9% menos). Os dias supõem compras na hora e ignoram temperos, poções e vizinhos: as diferenças são mais confiáveis que eles.

Calculando tudo, o número de pratos quase não muda o ritmo: de 1 a 7, de 16 a 17 dias para quem entra de hora em hora. Dez pratos levam 18.

**Custo aceito:** quem repete um prato só, ou nunca decora, e entra o dia todo leva de 10% a 15% mais dias; com três pratos, a diferença some. As 5 estrelas custam uns 10% de ritmo até haver cozinha para dez
pratos bons (perto do nível 40, saem de graça).

## 2026-12-24 — O 9º garçom fica para depois

O usuário perguntou se balcões com aparador poderiam voltar mais tarde no jogo, com +1 lugar por garçom. A alternativa simulada foi um 9º garçom no
nível 46 (63 lugares). **Nada muda por enquanto**: a equipe para em 8 garçons e 56 lugares.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| 9º garçom | Adiado, até haver um personagem novo para a vaga | Só ajuda quem já enche o salão. No nível 46, com 12 fogões: +10% de XP e +7% de moedas para quem entra de hora em hora, e zero para quem entra 1 ou 2× por dia, a quem falta comida, não lugar. Com 20 fogões, 2× por dia também ganha |
| Aparador de volta, com +1 | Não | 64 lugares, quase o mesmo que os 63 do 9º garçom, mas com uma regra a mais e prendendo o estilo do balcão |
| Mais lugares por garçom | Continuam 7 | Com até um terço das mesas em dupla, 8 lota a sala 12×12 do nível 7, e 9 nem cabe nela |

**Quando for feito**, o ponto de partida é:
- **Nível 46 e 4 milhões de moedas**, preço próprio: a fórmula (§6 do GDD) daria 128 mil. Vale de 77% a 89% do Conforto de hotel (6 milhões) para
  quem enche o salão, menos as cadeiras e mesas que ele pede (445 mil nas clássicas) e um desconto por não servir a todos.
- **Fora da conta dos desafios**: a meta deles usa os garçons que o nível permite, e subiria uns 12% até para quem não o contratou.
- **Simular de novo**: a simulação supôs 5 estrelas e fogões no nível 3, deixou de fora missões, temperos, poções e boost de XP, e andou mais rápido que o
  ritmo registrado. As porcentagens são mais confiáveis que os dias.

## 2026-12-24 — O aparador sai, e entra o conforto da casa

Pedido do usuário: que as cadeiras de cada nível caibam na sala sem forçar bagunça, sobretudo com a equipe completa. **Substitui** o aparador de
[Balcão com aparador](#2026-12-24--balcão-com-aparador-mais-lugares-por-garçom-e-troca-no-lugar); a troca de balcão no lugar continua.

**Problema:** com os aparadores, o salão pedia 72 lugares, e na sala 20×20 sobravam só 8% do chão, contando 4 casas por lugar e 20% de cozinha. No nível 9 já
faltavam 9%. Quem queria todos os clientes tinha que lotar a sala.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Aparador | Sai. Cada garçom cuida de 7 lugares, no máximo 56 | Sobram 24% do chão no fim. Travar em +1 descartado: 64 lugares ainda apertam (16%) e seriam duas regras para o mesmo ganho |
| O que entra | Conforto da casa: +15% no nível 28 (1,5 milhão) e +30% ao todo no 43 (6 milhões) | Mais ganho sem mais lugares, e um objetivo quando a loja esvazia |
| Uma compra para todas as cadeiras | Sim | Bônus por modelo de cadeira descartado: só 3 das 9 coleções têm cadeira do nível 24 em diante, então o estilo custaria clientes, e seriam 56 trocas, uma a uma |
| Como vale | Metade em clientes, metade no que cada um paga e dá de XP, como a decoração | Só com clientes, quem entra 1× por dia não ganhava nada: a ele falta comida, não movimento |
| Balcões | Ficam com o preço e a decoração | Quem os tem não perde pontos |
| Devolução | Uma vez: por balcão que tinha aparador, na sala ou no baú, o preço menos os 1.500 do balcão reto | Todos entram, comprados antes ou depois do aparador e acima do número de garçons: simples de explicar. Quem vender o balcão depois ainda recebe a metade de sempre |

O ritmo está em [Salas e garçons mais espaçados](progressao.md#2026-12-24--salas-e-garçons-mais-espaçados).

## 2026-12-24 — Balcão com aparador: mais lugares por garçom, e troca no lugar

**Problema** (levantado pelo usuário): no nível 13, com 5 garçons, a sala 16×16 parece vazia, e o único jeito de atender mais cadeiras
é contratar. O 8º e último garçom chega no nível 21.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Onde está o bônus | No balcão: +1 lugar do mármore (nível 8) ao entalhado, +2 no de gala e no de palácio | Pedido do usuário. O balcão caro só valia pela decoração. Subir todos para 8 não daria nada novo para comprar; móvel separado, treino do garçom e fogão nível 3 descartados |
| Como melhora | Balcões novos, melhores com o passar dos níveis | O usuário não quis balcão que sobe de nível |
| Limite | Um aparador por garçom, e contam os melhores | Sem ele, bastaria encher a parede de balcões. É do bônus, não da compra: há quem tenha 13 balcões |
| Balcão reto (nível 6) | Sem aparador | Por 1.500 moedas, o bônus chegaria cedo e barato demais |
| Posição | Livre | Um raio de alcance obrigaria a montar a sala em volta do balcão |
| Estilo | Toda coleção deve ganhar um balcão +2, aos poucos e também depois do último nível de hoje. A Jardim vem primeiro, por não ter balcão | Hoje só Gala e Clássica têm +2: com 8 garçons, 72 lugares contra 64 |
| Troca no lugar | Entre quaisquer modelos, com comida e tempero em cima, pelo preço de vender e comprar | Pedido do usuário: era preciso esvaziar o balcão. Mover a comida de um para outro não é mais necessário |
| Cobrança | O pedido leva o modelo que o jogador viu | Um toque repetido, ou uma tela atrasada, não cobra outra vez |
| Desafios | Continuam contando 7 lugares por garçom | Medem um salão básico, também sem decoração. Quem investe chega antes |

**Simulado** (modelo de ritmo: melhor mistura de pratos, sem missões, temperos nem compras; todos os balcões trocados de graça ao liberar,
o caso mais forte): o nível 42 vem de 7% a 17% antes, conforme o ritmo e os fogões. Mármore no lugar do de madeira custa 5.500 e se paga em 7 a 20 h de
salão no nível 13; gala no lugar do mármore custa 117 mil e, só pelo lugar, leva de 4 a 11 dias.

**Espaço:** 72 lugares cabem na sala 20×20, que comporta 96 no arranjo do vizinho Claude. Ele ainda não troca de balcão.

## 2026-12-23 — Manter 5 estrelas traz a Aurora, com 1 Diamante

Pedido do usuário: beneficiar quem mantém 5 estrelas (gorjeta ou Diamantes de vez em quando). Veio de uma revisão
adversarial da reputação, com quatro subagentes e um simulador.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Regras da nota | Ficam como estão | Batem com o GDD. Avaliação ruim valendo 3 vezes mais quase não muda nada para quem agenda o fechamento; nota puxada para 3 com o tempo faria o 5,0 piscar; fechar custar meia estrela tiraria o 5,0 de quem entra 1 ou 2 vezes por dia |
| Onde fica a dificuldade | No prêmio: 6 horas seguidas aberta com 5,0 | Quem agenda o fechamento já atende 94% a 98% dos clientes em 5,0; só a nota premiaria dois cliques na porta. Deixar comida para 6 h pede cozinha |
| Prêmio | 1 Diamante, na mão de uma cliente conhecida | Gorjeta por cliente descartada: seria aumento fixo de preço, e some no arredondamento até o nível 8. Diamante por dia descartado: daria para chegar a 5,0, fechar e receber sem cozinhar |
| Intervalo | No máximo uma visita a cada 3 dias | Com poucas cadeiras a comida dura tanto que as 6 h saem de graça; sem limite, encolher o salão renderia uns 25 por mês. Os 6 dias da primeira proposta eram de quando a visita só pedia a nota |
| Depois das 6 h | A visita fica garantida e espera o jogador | Nada se perde por dormir ou fechar. Sequência que zera o prêmio já foi recusada no cartão fidelidade |
| Missão | "Cinco estrelas": atender um cliente em 5,0, por 2 Diamantes, logo depois das lições | Ensina a agendar o fechamento. Fora das lições para não segurar os desafios de quem ainda não chegou a 5,0 |
| Avisos | Perda em vermelho, em um aviso só; nota dourada em 5,0; o cartão diz quanto a nota pesa | Perder nota aparecia em verde de sucesso, e fechar por falta de comida, em amarelo de festa |

**Simulado** (visitas em 30 dias, mediana de 5 jogos por caso, com a regra final):

| Ritmo | 14 fogões, agendando | 14 fogões, sem agendar | 6 fogões, agendando | Até 4 lugares, agendando |
|---|---|---|---|---|
| De hora em hora | 4 | 0 | 0 | 9 |
| A cada 4 h | 5 | 2 | 1 | 9 |
| 2 vezes por dia | 6 | 2 | 1 | 8 |
| 1 vez por dia | 8 | 4 | 3 | 8 |
| 2 h por noite | 9 | 6 | 9 | 9 |

O teto é de uns 10 Diamantes por mês, contra 44 do cartão fidelidade.

**Custo aceito:** favorece quem agenda o fechamento e, no começo do jogo, é difícil, porque a comida dura pouco. O salão
pequeno chega ao teto sem esforço, mas perde mais da metade das vendas.

## 2026-12-23 — Balcão vazio tira até 2 estrelas, e aí a lanchonete fecha

Substitui o limite de 1 estrela da decisão de 2026-12-22, "Balcão vazio tira no máximo 1 estrela".

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Limite | 1 → 2 estrelas por período sem comida | Pedido do usuário: já dá para fechar antes de sair, então esquecer pode custar mais. Sem limite descartado: uma noite de 8 h levaria um salão grande de 4,5 a 1,4 |
| No limite | A lanchonete fecha sozinha | Pedido do usuário. Reabrir é do jogador, e o movimento volta em 30 min |
| Quando chega lá | Conta a nota mostrada: 2 estrelas a menos, ou 1,0 | A média nunca chega exatamente a 1; sem isso, quem parte de 3 ou menos não fecharia |
| Reabrir sem comida | Fecha no próximo cliente, sem renovar o limite | Só quem come renova; senão, reabrir vazia custaria mais 2 estrelas |
| Dica | No aviso de ausência com queda de nota e no cartão da porta fechada | Quem é novo ainda não sabe que dá para fechar |
| Claude (vizinho) | Só abre com comida no balcão | Abrir vazia a faria fechar e reabrir sem parar |

**Efeito** (conta com comida sempre no balcão na volta): de 4,5 a 2,5 são 196 clientes sem comida, e
392 atendidos para voltar (com 1 estrela, 275): cerca de 14 h em um salão de 30 clientes/h e 4 h em um de 100/h.

**Custo aceito:** com a nota já em 1,0, o primeiro cliente sem comida fecha a lanchonete. Quem
parte de 3 estrelas demora a fechar (748 clientes sem comida), porque a queda perde força perto de 1.

## 2026-12-23 — Sem etapas de preparo: escolheu, já cozinha

Substitui a linha "Preparo" da rodada inicial (2026-12-21) e a etapa de preparo da ajuda entre
vizinhos (2026-12-21).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Preparo | Escolher a receita já começa a cozinhar; saem os 1 a 4 cliques de etapa | Pedido do usuário: cansativo e sem utilidade. Os cliques não tinham decisão, habilidade nem espera. Botão "Preparar tudo" descartado: seria mais um clique sem função |
| Modo de fazer | Os textos das etapas ficam na tooltip do cardápio | Dão sabor ao prato sem pedir nada, e servem se um dia o preparo voltar com alguma escolha |
| Ajuda de vizinho | Só limpar fogão estragado, com o mesmo limite e a mesma recompensa | Era a outra ajuda que já existia. Uma ajuda nova fica para depois, se fizer falta |
| Prato no meio do preparo | A migração o deixa pronto, com 30 h para servir | O jogador já pagou por ele, e o banco não conhece os tempos do catálogo |
| Banco | A coluna `prep_steps_done` fica, sem uso | A versão no ar ainda a lê até o próximo deploy; removê-la antes derrubaria o jogo |

**Custo aceito:** ajudar vizinhos fica bem mais raro. O desafio de vizinhança continua possível pedindo um prato.

## 2026-12-23 — Fechar quando a comida acabar

Substitui a linha "Quando fecha" da decisão de 2026-12-22 sobre fechar a lanchonete, que
tinha descartado esta opção. Fechar na hora continua existindo.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Agendar | O cartão da porta ganha "Fechar quando a comida acabar" | Pedido do usuário: a comida ainda dura horas, e ele não quer esperar sentado para fechar |
| Quando fecha | Logo depois da última porção do balcão, dentro da simulação | Ninguém encontra o balcão vazio, então a nota não cai. Descartado: agendar por horário, que erraria para mais ou para menos |
| Prato no fogão | Não segura a lanchonete aberta | Só o jogador serve; esperar por ele seria ficar aberta sem comida |
| Cancelar | No mesmo cartão, até ela fechar; a porta mostra "Fecha ao acabar" | Pedido do usuário. Sem a placa, quem voltasse a jogar levaria um fechamento de surpresa, e reabrir custa 30 min de movimento |
| Repetição | Vale uma vez: fechar ou abrir apaga o agendamento | Ligado para sempre, tiraria de vez o risco do balcão vazio |

**Custo aceito:** quem agenda sempre que sai não perde mais nota por ausência. O custo passa a ser o
movimento da reabertura.

**Como:** `closesWhenEmpty` em `dining/domain/opening.ts`, aplicado por `simulateDining`; coluna
`closes_when_empty` em `dining.dining_state`.

## 2026-12-22 — Nota de estrelas truncada em décimos

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Nota | Truncada em décimos na conta e na tela (4,999 = 4,9). Antes a conta usava a nota exata e a tela arredondava, então 4,95 já aparecia como 5,0 | Pedido do usuário: cada décimo vira um degrau, e o 5 é uma conquista |
| Chegar a 5 | Cada avaliação boa soma no mínimo o que soma em 4,9 (`MIN_GAIN`) | A média só se aproxima de 5: truncada, a tela pararia em 4,9 para sempre. Descartado: saltar para 5 a partir de 4,97, por exemplo, que é arredondar com outro nome |
| Banco | Segue exato, 0..100 | Truncar o valor guardado apagaria o progresso dentro do décimo |
| Aviso de ausência | Mostra a diferença entre as notas truncadas | Bate com o que o jogador vê no topo da tela |

**Efeito**: de 4 a 5 estrelas são 825 clientes atendidos (o 5,0 arredondado aparecia com 748),
250 deles entre 4,9 e 5. Com 5 estrelas, um cliente sem comida já leva a 4,9, e 40 atendidos
recuperam. O movimento cai no máximo 0,02 no multiplicador, dentro de cada décimo.

## 2026-12-22 — Fechar a lanchonete; ao reabrir, o movimento volta em 30 min

**Problema** (levantado pelo usuário): quem precisa sair e não tem tempo de encher o
balcão volta com avaliações ruins. Já dava para evitar guardando as mesas no baú, um
truque trabalhoso e escondido.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Quando fecha | Na hora do clique | Escolha do usuário. Descartado: "fechar quando a comida acabar" |
| Fechada | Ninguém chega e a nota congela; os fogões seguem o relógio | Sem cliente não há avaliação. O custo de ficar fora continua sendo não vender |
| Custo | O movimento volta de 25% a 100% em 30 min (`WARM_UP_MS`, `FIRST_MOVEMENT`) | Pedido do usuário: não valer a pena fechar a qualquer momento |
| Por que 30 min | Ver a tabela abaixo | Com 45 min ou mais, fechar à noite já fica pior que deixar aberto em um salão de 28 lugares |
| Por que começar em 25% | De 0%, o primeiro cliente levaria 8 min em 14 lugares; de 25%, 3 min | Reabrir e não ver ninguém parece defeito |
| Onde | Clicando na porta, que abre um cartão com o botão; fechada, ela mostra "Fechado" | Pedido do usuário: sem mais um botão na barra. O cartão evita fechar sem querer, já que reabrir custa 30 min de movimento |
| Reabrir | Só pelo jogador | Servir um prato não abre: dá para encher os balcões antes |
| Tempo fechada | Não muda o custo | Se fechar por pouco tempo custasse pouco, valeria fechar a cada balcão vazio |
| Vizinhos | Não pedem comida em lanchonete fechada, mas ajudam no fogão | Sem garçom e no escuro, vender seria estranho; a cozinha não para |

**Simulado** (comida de sobra por 24 h depois de reabrir, 4 estrelas): a partir de quanto
tempo sem comida fechar vende mais que deixar aberto e, entre parênteses, o saldo de clientes
de uma noite de 8 h.

| Salão | 15 min | **30 min** | 45 min | 60 min |
|---|---|---|---|---|
| 4 lugares | 15 min (+46) | **30 min (+43)** | 45 min (+41) | 50 min (+39) |
| 14 lugares | 15 min (+46) | **30 min (+36)** | 40 min (+27) | 55 min (+18) |
| 28 lugares | 15 min (+33) | **30 min (+12)** | nunca (−9) | nunca (−31) |
| 56 lugares | 15 min (+5) | **nunca (−42)** | nunca (−90) | nunca (−137) |

Para quem vende tudo o que cozinha (1×/dia, a cada 4 h), nenhuma dessas durações muda as vendas.

**Custo aceito:** em 56 lugares (fim do jogo) com comida de sobra, fechar à noite protege a
nota, mas perde uns 42 clientes de cerca de 10 mil por dia. E quem fecha toda noite tende a
ficar perto de 5 estrelas, então a nota separa menos os jogadores.

**Como:** regra em `dining/domain/opening.ts`; estado em `dining.dining_state` (`is_open`,
`reopened_at`). Na cena, `actors/shift.ts` (garçons) e `room-lights.ts` (luzes).

## 2026-12-22 — Garçom cuida de 7 lugares, e cada prato fica do lado de quem come

**Problema** (levantado pelo usuário): 6 lugares por garçom deixava usar poucas mesas e
cadeiras. E, com duas pessoas na mesma mesa, os pratos eram desenhados um em cima do outro.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Lugares por garçom | 6 → **7** (`SEATS_PER_WAITER`): de 7 lugares com 1 garçom a 42 com 6 | Pedido do usuário. O limite continua: encher a sala de cadeiras não traz mais gente. Substitui o 6 da decisão abaixo |
| Duas mesas encostadas, 6 cadeiras em volta | Aceito, sem regra nova (já contava como 6 lugares) | Arranjo que o usuário acha bonito. Limitar cadeiras por mesa não é preciso |
| Missões | Metas iguais; só as dicas mudam de número | "Salão cheio" fica em 18 lugares, abaixo dos 21 de três garçons: sobra folga para decorar |
| Pratos na mesa | Cada um a 0,32 casa do centro, para o lado da cadeira, com 16 px (eram 18) | Cabem quatro na mesa. É só desenho |

**Efeito** (script de ritmo: 1 tipo de prato por vez, sem missões nem compras): entrando a cada 4 h ou 10 h,
o nível 30 chega no máximo 0,2 dia antes. De hora em hora, a sala sem decoração em 4 estrelas
vai de 14,7 para 12,7 dias, e a bonita em 5 estrelas, de 9,1 para 8,9. O fluxo máximo sobe de
324 para 378 clientes/h. Mesas e cadeiras úteis ocupam no máximo 18% do piso (eram 16%).

## 2026-12-22 — Garçom cuida de lugares, não de clientes; e o baú

**Problema** (levantado pelo usuário): com muita cadeira, reputação e decoração não
serviam para nada. As três só aumentavam a procura, que batia no teto de 40 clientes/h
por garçom. No nível 8, com 26 lugares, 3 garçons e 23 pontos de decoração, a procura era
de 144/h para um teto de 120: tirar toda a decoração custava 3 clientes/h, e ir a 5
estrelas não trazia ninguém. O melhor era uma sala lotada e feia.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Limite do garçom | 40 clientes/h → **6 lugares** (`SEATS_PER_WAITER`). Fluxo = `min(lugares, garçons × 6) × 5 × reputação × (1 + decoração)`. Substitui `min(demanda, garçons × 40)` | Reputação e decoração multiplicam sempre. No nível 8 bastam 18 cadeiras, e a sala 12×12 comporta 24 em mesas de 4 com corredor |
| 7 ou 8 lugares | Descartado | 6 deixa mais espaço para decorar |
| Gorjeta (decoração aumenta o preço) | Descartada | A sala bonita precisaria de mais cadeiras (nível 15 em 7,2 dias, contra 5,4) e ganharia ~50% mais moedas em 45 dias. Em pratos de 2 moedas, 20% viraria zero |
| Preço da cadeira | Continua 25 | Com 40 ou 60, quem segue as missões chega ao mesmo nível no mesmo dia; quem gasta tudo no começo e entra 2×/dia empaca entre os níveis 1 e 3. O freio agora é o garçom |
| Missões | "Reforço na equipe" vem antes de "Mesas completas" e "Mesa nova"; "Equipe afinada", antes de "Salão cheio". "Mesa nova" pede 8 cadeiras (eram 6) | O garçom vem antes das cadeiras de que vai cuidar. Com um só, "Mesas completas" (8 lugares) deixaria 2 cadeiras sem uso; com dois, "Salão cheio" (18) deixaria 6. Com 8 compradas são 12 lugares, na medida para dois |
| Baú | Seção da loja e botão na edição: grátis, sem limite, sem ocupar piso | Pedido do usuário: tirar da sala sem vender pela metade. Como móvel, ocuparia piso e exigiria regras para vender o baú cheio |
| Tirar do baú | Não conta para missões nem exige nível | O jogador já comprou |

**Efeito** (robô, entrando a cada 4 h, dias até o nível 10 / 15 / 30):

| Sala | antes | depois |
|---|---|---|
| Lotada, sem decoração | 1,5 / 4,7 / 22,0 | 2,1 / 6,1 / 25,2 |
| Bonita, com menos cadeiras | 2,2 / 5,4 / 22,7 | 2,1 / 5,5 / 22,0 |

**Custo aceito:** quem já lotou a sala perde movimento no começo (o salão do exemplo
cai de 120 para 100/h, e com 5 estrelas vai a 133). O fluxo máximo sobe de 240 para
324/h, com 6 garçons, 5 estrelas e decoração no teto: de hora em hora, a sala bonita
ganha ~19% mais moedas em 30 dias; a cada 4 h, ~5%.

## 2026-12-22 — Balcão vazio tira no máximo 1 estrela

**Problema** (levantado pelo usuário): quem faltava um dia ou esquecia de deixar comida
voltava com cerca de 1 estrela. Em um salão grande, 4 h de balcão vazio já levavam
de 4,5 a 1,4: quanto maior a lanchonete, mais rápida a queda.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Limite | 1 estrela por período sem comida, renovado quando um cliente volta a comer. Substitui "Limite de queda por ausência: fora, por ora" | Esquecer por 4 h ou por 2 dias pesa igual, em qualquer tamanho de salão |
| Onde fica | `dining.dining_state.reputation_floor`, o piso do período atual | A simulação roda em janelas curtas: sem guardar o piso, cada sincronização renovaria o limite |

**Efeito** (robô, 30 dias): quem entra 1×/dia volta com 4,0 estrelas (era 1,0) e vende o
mesmo; 2×/dia com 6 fogões, +25% de vendas; a cada 4 h, +15%; de hora em hora, igual.

**Custo aceito:** com a nota alta chegam mais clientes, então a comida acaba antes (1×/dia,
6 fogões: 13 h → 9 h por dia) e mais gente vai embora sem comer. A reputação também
separa menos os jogadores: a vantagem de quem joga sempre passa a ser vender o dia todo.

## 2026-12-22 — O prato atrai seus fãs, e os balcões esvaziam um de cada vez

**Problema** (levantado pelo usuário): todo cliente comia do balcão mais cheio, então
os balcões se igualavam e acabavam quase juntos. Nenhum ficava livre para o próximo prato,
e o que cada personagem pedia não tinha relação com quem ele é.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Qual prato sai | Qualquer balcão com comida, com a mesma chance. Substitui "balcão com mais porções" | O balcão com poucas porções acaba antes. Peso pelo número de porções descartado: voltaria a segurar os pequenos |
| Sorteio | Conta feita a partir do minuto da chegada, sem `Math.random` | A simulação segue igual em uma ou em várias sincronizações, sem migração |
| Favoritos | 3 por cliente, no catálogo: um até o nível 8, um do 9 ao 19, um do 20 em diante. Cada prato tem 1 ou 2 fãs | Sempre há favoritos liberados |
| Efeito do favorito | O prato vendido dá 3× mais chance de aparecer a quem gosta dele. Só na cena, não nas vendas | Pedido do usuário: leve, mas notável. Descartado: o cliente sempre pedir o favorito que está no balcão, que pesava demais e mexia nas vendas |
| Vez de cada um | Só os 4 últimos que vieram esperam. Substitui "todos têm sua vez antes de alguém repetir" | Com a regra antiga, todos apareceriam o mesmo tanto e a atração sumiria |
| Feijoada | Favorita da Dalva, porque a couve vem da horta dela | O gosto vem da pessoa, não da origem nem da fé |

**Efeito nos balcões**: clientes até o primeiro esvaziar (mediana de 300 sorteios): café 10 + pão
de queijo 30, 39 → 19; X-salada 26 + bolo de cenoura 70 + caldo verde 120, 214 → 76; quatro
balcões (26 a 260 porções), 483 → 101. O total de clientes, moedas e XP para vender tudo
não muda, só a ordem.

**Efeito na cena** (3 pratos, um deles feijoada, 3 pessoas no salão): a Dalva é 1 em 11
clientes, contra 1 em 13 sem feijoada, e pede feijoada em cerca de metade das vezes.

## 2026-12-22 — Reputação em estrelas e jogo viável uma vez por dia

**Problema** (levantado pelo usuário): quem entra uma vez por dia perdia os pratos
deixados no fogão até o nível 6. E a reputação, em %, parecia sempre um
desconto: o multiplicador só chegava a ×1 com 100%.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Pratos para render | Todos levam ≥ 30 h entre o fim do preparo e estragar (eram 10 a 24 h em sete deles). Teste em `recipes.test.ts` | Um dia mais folga para o horário variar. Rápidos e especiais não mudam: continuam para quem está por perto |
| Missão | "Cozinha abastecida": 4 fogões comprados (6 no total), depois do terceiro garçom | De 3 para 6 fogões, quem entra 1×/dia quase dobra as vendas, e nada no jogo sugeria isso |
| Escala | 1 a 5 estrelas na tela; no banco segue 0..100, sem migração (50 = 3 estrelas) | Estrela é a linguagem de avaliação; ninguém muda de posição |
| Multiplicador | `6 × (0,3 + 0,7 × rep/100)` → `5 × (1 + 0,2 × (estrelas − 4))`: 4 estrelas = ×1, 5 = ×1,2 | Acima de 4 vira bônus. Clientes por lugar/h com 1, 2, 3, 4 e 5 estrelas: 1,8 / 2,85 / 3,9 / 4,95 / 6 → 2 / 3 / 4 / 5 / 6. Curva não linear descartada: mudaria as visitas |
| Subir e cair | ±0,2 fixo → média móvel (peso 1/250). Substitui "Cliente sem comida tira 0,2" | Baixa recupera rápido (com 1 estrela o ganho dobra e compensa a metade dos clientes de 3 estrelas); alta cai rápido |
| Equilíbrio | Ganho = perda em **3 estrelas** | A nota é a média real entre 5 (comeu) e 1 (não comeu). Em 4 estrelas, atender só metade já garantiria o movimento normal, e na simulação as visitas subiam mais |
| Limite de queda por ausência | Fora, por ora | Não foi pedido; a recuperação mais rápida já alivia |
| Textos | Cards sem fórmulas: o que é, como subir e uma dica | Parágrafos longos ninguém lê (pedido do usuário) |

**Efeito**: de 1 a 3 estrelas são 173 clientes atendidos (eram 250); de 5 a 4, 72
perdidos (eram 125); de 3 a 4, 173 atendidos (eram 125). No robô, por 30 dias, as
vendas de quem entra 1×/dia mudam menos de 3% e as de hora em hora, +3%. Quem
ganha é o meio-termo com 6 fogões: a cada 4 h, +13%; 2×/dia, +24%.

**Custo aceito:** chegam mais clientes por dia, porque a nota se recupera antes
(+1% de hora em hora, até +20% em quem entra 1×/dia, e a maioria desses extras não acha
comida). Quem fica com o balcão vazio por muitas horas ainda volta perto de 1
estrela.

## 2026-12-22 — Jogar comida fora

**Problema:** um prato pronto sem balcão livre prendia o fogão até estragar
(até 2 dias, na feijoada), e um balcão com o prato errado só esvaziava
vendendo. Clicar no fogão só mostrava o erro "Nenhum balcão livre".

**Decisão** (pedida pelo usuário): dá para jogar fora o prato que está
cozinhando ou pronto no fogão e todas as porções de um balcão, sempre com
confirmação. Sem reembolso: o custo da receita e o tempo já são o preço do
erro, e assim não há o que explorar. Descartar no fogão não conta para
missões de cozinhar. O fogão pronto sem balcão passa a abrir o painel, que
explica o motivo.

**Fora:** descartar durante o preparo (o clique no fogão faz a etapa; dá para
descartar assim que começa a cozinhar) e descartar só parte de um balcão.

**Alternativa descartada:** reembolso parcial, que tiraria o peso da escolha
da receita.

## 2026-12-22 — Cliente sem comida tira 0,2 de reputação (era 0,5)

**Problema:** com −0,5 por cliente perdido contra +0,2 por atendido, uma
hora de balcão vazio desfazia 2,5 horas de serviço. Com 5 lugares e
1 garçom, uma noite (8 h) de balcão vazio levava a reputação de 55% a 0%, e
voltar a 55% levava ~19 h. A reputação virava um medidor de "esqueceu de
abastecer", contra o "voltar mais tarde vale a pena" do jogo casual.

**Decisão** (escolhida pelo usuário): `REPUTATION_LOSS_MISSED = 0,2`, igual
ao ganho. No mesmo cenário, 1 h vazio custa ~4 pontos e uma noite leva de
55% a ~27%, com ~8 h para recuperar. Esquecer de abastecer continua
custando moedas, XP e reputação. Os textos da tela leem a constante.

**Alternativas descartadas:** −0,25 (quase o mesmo efeito, conta menos
redonda); teto de perda por hora de balcão vazio (mais fiel, mas mais
complexo de manter determinístico entre sincronizações).

## 2026-12-22 — Lugar exige cadeira virada para a mesa e passagem do garçom

**Problema:** bastava a cadeira encostar numa mesa. Dava para encher o salão
sem corredor (cruzes mesa + 4 cadeiras encaixadas, ~0,8 lugar por casa,
50+ lugares numa 10×10) e a rotação da cadeira não fazia diferença.

**Decisão** (escolhida pelo usuário): a cadeira conta como lugar só se
estiver virada para a mesa que toca **e** se o garçom chega do balcão, por
casas livres, até o lado da cadeira ou da mesa. A passagem vale pela
cadeira, não só pela mesa: exigir uma casa livre ao lado da mesa impediria
a mesa de 4 lugares. Sem balcão, não há lugares. Layouts existentes não
precisam de migração (o lugar é derivado); a cena usa a mesma função
(`seating`) para sentar clientes e posicionar o garçom.

**Alternativas descartadas:** limitar cadeiras por mesa (a mesa de 4 é
natural); exigir só a rotação (não resolve o salão sem corredor).
