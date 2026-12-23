# Decisões: Móveis, decoração e editor

[Índice de decisões](../decisions.md). Mais recente no topo.

## 2026-12-23 — Coleções de evento: um lugar só na loja, que some com elas

Pedido do usuário, a começar pelo Natal.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Lugar na loja | Uma seção no topo, só enquanto há evento, com o prazo escrito. Dois eventos juntos viram abas dela | Uma seção nova por coleção encheria a loja. Junto das permanentes, a peça pareceria estar sempre à venda |
| Botão na tela | O símbolo do evento em uma medalha vermelha, com o nome embaixo, no canto inferior direito, direto para a seção | Ideia do usuário. Some com o evento. Só o símbolo, sem medalha nem nome, descartado: a árvore sumia entre as do parque. Uma caixa com nome e prazo, no topo, descartada: pesava na tela, e o prazo já está na loja |
| Nome | "Evento", e não "da época" | O usuário quer também eventos espontâneos, fora do calendário |
| Depois do fim | Sai da loja, e quem comprou fica com a peça. Vender avisa que não dá para comprar de novo | É o que torna a peça rara. O servidor confere a data na compra |
| Níveis do Natal | Variados, do 7 ao 15 | Pedido do usuário: no começo o jogador precisa aprender e investir em cozinha e lugares. Tudo no nível 2 descartado |
| Pontos | No evento, um pouco acima de uma peça permanente do mesmo preço: 64 com uma de cada no Natal. Depois, 1 por peça, 3 no trenó e 2 na poltrona e na porta | Pedido do usuário: um valor bom no Natal, bem pouco depois, sem desequilibrar. Descartados: metade depois do evento, que na sala simples ainda dava até +20% de clientes para sempre; e o dobro do que é hoje, até +34% no evento. O trenó é pago em Diamantes e o mais bonito: 1 ponto era cruel (usuário) |
| Conjunto "Noite de Natal" | Saiu, antes de ser lançado | Pedido do usuário: a época já é o bônus das peças |
| Pisca-pisca | 1.400 moedas e 10 pontos → 250 e 2, e todos os iguais contam enquanto o evento dura | Pedido do usuário: enfeitar a casa toda. A parede já limita (15 no nível 12, 19 no 20). Limite de 10 descartado: mais uma regra para explicar, por quase nenhuma diferença. Contar todos também depois descartado: até 19 pontos para sempre, por 4.750 moedas |
| Luzes | Piscam na cena: dois quadros da mesma arte, trocados a cada 0,7 s | Pedido do usuário. Devagar, para uma parede cheia não virar flash, e parado para quem pede menos movimento no sistema |
| Como explicar | Um relógio ao lado dos pontos e uma linha na tooltip: "Decoração: 10 até 6 de janeiro, depois 1" | O usuário não quer tooltip longa. Por isso a regra é uma só, igual em todo evento. "No Natal" descartado: nem todo evento é masculino ou tem data |
| Fim do Natal | 6 de janeiro | O usuário quer que pegue o começo de janeiro, ainda em clima de festa |
| Listas separadas | Fora de `FURNITURE` e `SURFACES` | Parabéns de nível, desafios, missões e o vizinho Claude leem essas listas e contariam com uma peça que some |
| Missão especial | "Natal na lanchonete": servir clientes até o Dia de Reis, por 150 × nível moedas e 8 Diamantes | A primeira lançada. Os Diamantes pagam o trenó |

**Clientes a mais** (pela decoração, com uma de cada peça já liberada e as duas paredes cheias de pisca-pisca):

| Sala | No evento | Depois |
|---|---|---|
| Nível 10, bem montada (ainda sem pisca-pisca) | +4% | +1% |
| Nível 15, bem montada | +7% | +1% |
| Nível 30, bem montada | +2% | menos de 1% |
| Nível 15, quase sem decoração | +24% | +5% |

Com duas de cada, a sala bem montada chega a uns +10% no evento e +2% depois.

**Custo aceito**: quem deixar a porta de Natal em uso depois do dia 6 fica com 2 pontos de porta, e precisa trocar. E quem
estiver fora na virada recebe os clientes de toda a ausência já com os pontos menores.

## 2026-12-23 — Mobiliar bem vale mais que repetir enfeite barato

Depois de outra revisão adversarial, pedida pelo usuário. Substitui a linha "Peças iguais" de
[Linhas aos poucos](#2026-12-22--linhas-aos-poucos-decoração-sem-teto-e-bônus-de-combinar) e a parte do "Custo aceito" sobre a sala simples cheia de
enfeites de [Cada peça vale a sua nota](#2026-12-23--cada-peça-vale-a-sua-nota-sai-o-combinar-entram-os-conjuntos).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Curva | Continua `p / (p + 80)` | Com 7 curvas (outras constantes, raiz, teto de 50%), o nível 30 mudou no máximo 1,2 dia. O problema era a soma dos pontos |
| Peças iguais | Só as 4 primeiras → só as **2** primeiras | Móveis simples com 4 de cada enfeite barato (284 pontos, ~46 mil moedas) ganhavam da Gala completa (169 pontos, ~546 mil e 20 Diamantes), em só 24 das 400 casas de piso. Cópias valendo 1, ½, ¼ descartado: a nota do card deixaria de ser fixa |
| Cadeira, mesa e balcão | O dobro da nota: cadeira de gala 22 → 44, mesa 20 → 40, balcão 14 → 28 | São o que mais se vê e o que mais custa, e um conjunto novo quase não mudava a sala |
| Luxo | Cafeteira 10 → 14, pêndulo 12 → 16, piano 16 → 18, xícara 20 → 21, espelho de gala 10 → 12, relógio de sol 12 → 14, porta entalhada 21 → 23, fogão esmaltado 5 → 8, de gala 6 → 10 (evoluir soma o mesmo) | A cafeteira, de 20 mil, valia 1 ponto a mais que o urli, de 1.500. O que é pago em Diamantes continua no topo do seu tipo |
| Ajustes | Luminária 3 → 4, lousa 6 → 7, letreiro 7 → 8 | Outra peça valia o mesmo por menos moedas |
| Card da loja | Diz "média" em fogão, balcão, mesa e cadeira, e as janelas de trocar e evoluir fogão também | Com o mesmo ícone, a cadeira de gala (22) parecia melhor que a xícara de ouro (20), mas uma sozinha soma menos de 1 ponto |
| Outra mecânica | Não: gorjeta, degraus de beleza ou só visual | Nenhuma ficou melhor no conjunto. Gorjeta segue descartada em [Salão](salao.md); degrau faz a peça do meio não valer nada |

Sala Gala completa: 169 → 234 pontos; sala simples cheia de enfeites baratos: 284 → 189. No nível 14, a Clássica completa passa de 69 para 90, e a
simples cheia, de 135 para 73. Um teste em `decor.test.ts` guarda essa ordem.

**Simulação** (robô, 16 sementes, 14 fogões, fecha quando a comida acaba), dias até o nível 30, antes → depois:

| Ritmo | 1 de cada enfeite | Até o limite de iguais |
|---|---|---|
| A cada 5 min | 9,9 → 9,8 | 9,5 → 9,6 |
| A cada 1 h | 10,5 → 10,5 | 10,2 → 10,2 |
| A cada 4 h | 12,4 → 12,4 | 13,3 → 12,4 |
| 1× por dia | 25,9 → 25,8 | 31,3 → 27,6 |
| 2 h por noite | 14,1 → 14,5 | 15,6 → 15,3 |

**Custo aceito:** quem já repete enfeites perde clientes na hora (nas 3 salas do banco de dev, o bônus vai de +34% a +33%, de +25% a +22% e de +46% a
+36%). Ninguém perde peça nem moeda. Quem entra 1× por dia continua quase sem sentir a decoração, porque o limite dele é a comida.

## 2026-12-23 — Cada peça vale a sua nota: sai o combinar, entram os conjuntos

Depois de uma revisão adversarial da mecânica, pedida pelo usuário. Substitui a linha "Fórmula" e as demais regras de combinar de
[Combinar pelo quadrado da fração de cada linha](#2026-12-22--combinar-pelo-quadrado-da-fração-de-cada-linha), as linhas "Enfeites de outra linha" e
"Avisar que combinar vale mais" de [Enfeite nunca tira pontos](#2026-12-22--enfeite-nunca-tira-pontos-e-a-loja-mostra-a-nota-da-peça), e a linha
"Avulsas" de [Linhas aos poucos](#2026-12-22--linhas-aos-poucos-decoração-sem-teto-e-bônus-de-combinar).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Combinar | Sai | Castigava quem mistura por gosto (cadeiras alternadas, uma mesa diferente no meio), e a loja enganava: a porta retrô dizia "+4" e tirava 8. Em salas de uma linha só, 116 de 132 trocas por uma peça de nota maior tiravam pontos. E rendia pouco: a linha inteira trazia de 0% a 3,3% mais clientes que a mistura das melhores peças. Descartado: +6 pontos por tipo da linha principal, mais simples, mas que ainda castiga a mistura (91 de 132) |
| Conjuntos | 8 conjuntos de 2 ou 3 enfeites, de +3 a +6 (38 ao todo), uma vez por sala, escritos no card da peça | Ideia do usuário (peças com "passivas"). Só enfeites, porque não tomam o lugar de outra peça: trocar uma cadeira nunca desfaz um conjunto. Descartado: bônus por comprar várias iguais, que premia a repetição. Adiado: cadeira ligada a uma mesa certa, porque a decoração não olha a posição |
| Piso e parede | Ganham nota, na ordem do preço: piso de 0 a 22, parede de 0 a 18 | Só valiam por combinar |
| Piso inicial | Madeira (grátis, 0). O xadrez vai para a loja: nível 2, 300 moedas, +3 | O usuário acha o xadrez mais bonito, então ele é a melhoria. Quem já jogava fica com os dois |
| Nome | "Linha" → **"Coleção"** na tela. No código segue `line` | Palavra de loja de móveis. `line` está gravado nos desafios |
| Para que servem | Achar peças que ficam bem juntas, planejar e o desafio "Sala com estilo" | Não dão pontos |
| Coleção incompleta | Não precisa ter fogão, balcão, enfeite de parede nem porta. Fogão simples e esmaltado viram avulsos | O simples é cinza-azulado, e o esmaltado, verde: bonitos, mas não se parecem com a Caseira nem com a Clássica. Retrô, tandoor, industrial e Gala continuam nas delas |
| Vizinho Claude | Passa a comprar piso e parede também, não só porta | Agora eles dão pontos, e regra nova vale para ele |
| Curva | Continua `p / (p + 80)`, sem teto | 80 pontos dão +50%, e o bônus nunca chega a +100%. Um teto de +50% encheria por volta do nível 10, e daí em diante peça nova não valeria nada |

**Simulação** (robô, 12 sementes), dias até o nível 30, antes → depois: 1× por dia, 58,5 → 58,7; 2× por dia, 23,0 → 23,3; a cada 3 h,
15,5 → 15,5; a cada 1 h, 10,8 → 10,8; à noite, 13,1 → 13,3. Bônus de quem joga de hora em hora: nível 5, +27%; 10, +51%; 20, +69%; 30, +80%.
Com conjuntos 4 vezes mais fortes, a maior diferença foi de 5% (1× por dia).

**Custo aceito:** a Gala tem as maiores notas e, no fim do jogo, é a sala que mais rende. E uma sala simples com 4 de cada enfeite ainda passa
de uma sala inteira bem montada; ocupa muito piso, e nenhuma sala real chegou lá.

## 2026-12-22 — Enfeite nunca tira pontos, e a loja mostra a nota da peça

Pedido do usuário. Substitui as linhas "Decoração e parede" e "Loja" e o "Custo aceito" dos enfeites em
[Combinar pelo quadrado da fração de cada linha](#2026-12-22--combinar-pelo-quadrado-da-fração-de-cada-linha).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Enfeites de outra linha | Não diluem mais: são 4 vagas no chão e 4 na parede, que ficam com as peças que dão mais pontos | O enfeite é um extra; a cadeira ocupa o lugar de uma que combinaria. E a Clássica só tem enfeite de chão no nível 22. Contar 4 por linha, sem disputa de vagas, descartado: encher a sala de enfeites de todas as linhas passaria dos 81 |
| Bônus separado por tipo, mais um entre tipos | Não criar | A fórmula já é isso: dos 81 pontos, 9 são de cada tipo com ele mesmo e 72 dos pares de tipos |
| Cadeira, mesa, balcão e fogão na loja | "Todas assim: +7 pontos" → "Decoração 8", a nota da peça | Uma cadeira entre 28 soma uns 0,3 ponto, e a tela só mostra inteiros. A nota é fixa e dá para comparar |
| Avisar que combinar vale mais | Uma frase nas abas e o selo "Combina com a sua sala", sem números | Os pontos dependem da sala toda |

**Custo aceito:** trocar a sala inteira de uma linha para outra ainda passa por um vale: 81 → uns 41 → 81.

## 2026-12-22 — Combinar pelo quadrado da fração de cada linha

Pedido do usuário. Substitui a linha "Combinar" e, na loja, a parte "com a parte de combinar separada" da linha "Na tela" de
[Combinar vale mais a cada tipo, e tudo em pontos inteiros](#2026-12-22--combinar-vale-mais-a-cada-tipo-e-tudo-em-pontos-inteiros),
e as linhas "Combinar" e "Quando um tipo combina" da decisão anterior a ela.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Fórmula | `tipos × (tipos − 1)` da melhor linha → soma, por linha, do quadrado de quantos tipos ela preenche (até 81) | Ideia do usuário: um total fixo vezes o quadrado da fração. Meio a meio vale metade; em três, um terço. Antes, com 28 cadeiras, só a 14ª mudava algo |
| Onde se mede a fração | Na sala inteira, juntando os 9 tipos | Separada por tipo, cadeiras clássicas com mesas industriais dariam o bônus cheio, e o objetivo é a sala combinar |
| Valor estético da peça | Não multiplica o bônus | A peça bonita já vale mais sozinha. Multiplicar contaria duas vezes e deixaria a Caseira quase sem bônus |
| Decoração e parede | 4 peças da linha preenchem o tipo | Sem mínimo, um quadro sozinho valeria a parede inteira |
| Loja | Mostra só o que a peça vale sozinha; sai o progresso por linha | Pedido do usuário. O bônus depende da sala toda |
| Card de clientes/h | Ícones no lugar dos nomes: cadeira, estrela e vaso | Pedido do usuário. O nome continua para leitor de tela e ao passar o mouse |

**Simulação** (12 sementes), dias até o nível 30, regra anterior → esta: 1× por dia, 58,8 → 58,9; 2× por dia,
23,3 → 23,4; a cada 3 h, 15,7 → 15,6; a cada 1 h, 10,8 → 10,9; à noite, 13,1 → 13,2. Bônus de quem joga de hora em
hora: nível 5, +29%; 10, +53%; 20, +71%; 30, +80%. A curva não mudou.

**Custo aceito:** uma peça de outra linha dilui a sala. Numa sala toda Clássica com 4 enfeites, a luminária Caseira
soma 3 pontos, mas tira 4 de combinar. E trocar a sala inteira de uma linha para outra passa por um vale: 81 → uns 41 → 81.

## 2026-12-22 — Combinar vale mais a cada tipo, e tudo em pontos inteiros

Pedido do usuário. Substitui as linhas "Curva" e "Combinar" de
[Linhas aos poucos, decoração sem teto e bônus de combinar](#2026-12-22--linhas-aos-poucos-decoração-sem-teto-e-bônus-de-combinar).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Combinar | Degraus de +3%, +6% e +10% com 3, 5 e 8 tipos → `tipos × (tipos − 1)` pontos (2 por par que combina): 2, 6, 12, 20, 30, 42, 56 e 72 | Nos degraus, o 4º, o 6º e o 7º tipo não valiam nada. Por pares, cada tipo combina com todos os que já estavam lá e vale mais que o anterior. Potência (2, 4, 8...) descartada: os últimos tipos valeriam mais que todo o resto da sala |
| Onde soma | Nos pontos da sala, dentro da curva | Uma conta só, e tudo aparece em pontos. Contra: rende menos clientes numa sala que já tem muitos pontos. Os 72 pontos, mais que um conjunto completo da Gala, compensam |
| Curva | `80% × p / (p + 80)` → `p / (p + 80)` | O começo tinha ficado fraco. Com 80 pontos a sala tem os +50% do teto antigo. `p / (p + 60)` descartada: no fim passa de +83% |
| Na tela | Pontos no lugar de "% de clientes", com a parte de combinar separada. Total arredondado na regra, não só na tela | Pedido do usuário: número inteiro. Arredondar na regra mantém tela e conta iguais |

**Simulação** (12 sementes, como na decisão anterior), dias até o nível 30, na regra do teto de 50% → agora: 1× por dia,
59,2 → 58,8; 2× por dia, 23,3 → 23,3; a cada 3 h, 15,6 → 15,7; a cada 1 h, 11,1 → 10,8; à noite, 13,6 → 13,1.
Bônus de quem joga de hora em hora: nível 5, +27%; 10, +52%; 20, +70%; 30, +79%.

## 2026-12-22 — Linhas aos poucos, decoração sem teto e bônus de combinar

**Problema** (levantado pelo usuário): cada linha aparecia inteira num nível só e parava de crescer, e nada
compensava montar a sala combinando. O teto de +50% enchia com 25 vasos (1.500 moedas) ou só com as
cadeiras e mesas (224 pontos na Gala), então nenhum bônus novo teria efeito.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Curva | `min(50%, pontos × 1%)` → `80% × p / (p + 80)` | Ideia do usuário: sem teto, cada ponto vale menos que o anterior, e o começo quase não muda. `(100 + x) / 100` é uma reta e não desacelera; raiz e logaritmo crescem sem limite. Testados 60%/60 e 100%/100: o ritmo é parecido, mas o primeiro dá pouco motivo para decorar no fim, e o segundo passa de +85% |
| Fogão, balcão, mesa e cadeira | Contam pela média do tipo | Pela soma, dezenas de cadeiras apagariam qualquer enfeite |
| Peças iguais | Só as 4 primeiras de decoração e de parede | 100 vasos custam 6 mil moedas e dariam +63% |
| Combinar | +3%, +6% e +10% com 3, 5 e 8 dos 9 tipos, multiplicando fora da curva. Substitui "Bônus por linha completa: fora" de [Linhas de estilo e enfeites de parede](#2026-12-22--linhas-de-estilo-e-enfeites-de-parede) | Dentro da curva, encolheria no fim do jogo. Os 9 não são exigidos: a porta da Gala custa Diamantes |
| Quando um tipo combina | Metade das peças dele é da linha | Trocar cadeiras uma a uma não tira o bônus de uma vez |
| Peças simples do começo | Não combinam (sem pontos ou grátis) | A sala inicial já teria 6 tipos da Caseira: bônus de graça, perdido na primeira cadeira melhor. Na simulação, com elas valendo, o robô passava quase o jogo todo na Caseira |
| Avulsas | Vaso, estante, aquário e fonte: ~25% mais pontos, sem linha | Não podem combinar. Cadeira e mesa ficam sempre em alguma linha |
| Níveis | No máximo 2 peças da linha por nível, mesa e cadeira juntas, linhas sobrepostas. O conjunto que conta como uma novidade passa de 3 para 2 peças | Substitui a linha "Níveis" da mesma decisão. Cadeira sem mesa que combine foi o problema original |
| Pontos | Refeitos: nas peças de conjunto, valem pelo conjunto (cadeira de gala 3 → 22) | A média tirou o peso da quantidade |
| Preços | Estante 400 → 600; cadeira de gala 2.000 → 1.500 | A estante dava pontos demais por moeda; o conjunto da Gala (56 cadeiras) ficava fora do alcance |

**Simulação** (robô, 12 sementes por ritmo, 7 fogões), dias até o nível 30, antes → depois: 1× por dia,
59,2 → 59,1; 2× por dia, 23,3 → 23,8; a cada 3 h, 15,6 → 15,6; a cada 1 h, 11,1 → 11,0; jogando à noite,
13,6 → 13,5. Bônus no nível 30: quem joga muito vai de +50% a uns +75%; quem entra 1× por dia, de +50% a +22%,
porque aí o limite são os fogões, não os clientes. As moedas ganharam destino: jogando muito, o robô chega ao 30 com
uns 25 a 38 mil, contra 200 a 225 mil.

**Melhor linha por nível** (só moedas, 2 de cada enfeite): 10, Clássica; 15, Clássica; 20, Industrial;
25, Clássica e Indiana; 30, Gala e Clássica.

**Custo aceito:** salas cheias de vasos iguais perdem clientes na hora da troca. Ninguém perde peça nem moeda.

**Pendente:** peças fortes de fim de jogo. Caseira para em 5 dos 9 tipos (faltam balcão, mesa, cadeira e parede que
combinem), e Retrô e Industrial param de crescer nos níveis 17 e 20.

## 2026-12-22 — A loja mostra só a próxima novidade de cada tipo

**Problema** (levantado pelo usuário): não havia onde ver o que cada nível libera, e a loja mostrava tudo
de uma vez. No nível 1, 67 das 72 peças apareciam bloqueadas.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Seções por tipo | O que já liberou e a próxima novidade daquele tipo. Bloqueadas à vista no nível 1: 67 → 11; no 10: 54 → 11 | Menos ruído, e sempre há algo a esperar. Só os itens do nível seguinte (ideia inicial) descartado: os níveis 6, 9, 15, 19 e 20 não liberam peças, e quase toda seção ficaria sem prévia |
| Linhas | Continuam mostrando todas as peças | É onde se planeja e se vê a peça de luxo que está longe |
| Já comprado | Piso, parede e porta comprados aparecem sempre e podem ser usados, mesmo se o nível deles subir | O servidor já permitia; a loja é que mostrava "Libera no nível N" |
| Próximo nível | A barra de XP abre um cartão com o que falta, a recompensa e o que o nível seguinte libera | Antes só se sabia depois de subir. Substitui em parte a revisão de 2026-12-22 em [A tela explica as mecânicas](interface.md#2026-12-21--a-tela-explica-as-mecânicas), que deixou XP e nível sem card: o cartão volta, mas só com o que vem a seguir, sem explicar como se ganha XP. Lista com todos os níveis descartada: estragaria a surpresa e seria longa |

## 2026-12-22 — Linhas de estilo e enfeites de parede

**Problema** (levantado pelo usuário): as peças bonitas eram soltas, cada uma de um
estilo. A cadeira de veludo vermelho não tinha mesa que combinasse, e nada
podia ser pendurado nas paredes.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Linhas | 6: Caseira, Clássica, Retrô, Industrial, Indiana e Gala. Campo `line` obrigatório em móveis, pisos, paredes e portas; um teste exige uma peça de cada tipo por linha | As peças que já existiam viraram o começo de cada linha, e as novas completam o que faltava |
| Novidades por nível | Um conjunto (3+ peças da linha no mesmo nível) conta como uma | Com o limite de 4 por nível, espalhar 37 peças faria a mesa chegar muito depois da cadeira. Aumentar o limite traria de volta o excesso |
| Níveis | Clássica 11, Retrô 14, Industrial 16, Indiana 18, Gala 24 | Níveis com folga, junto de uma peça da mesma linha que já liberava ali. O que já existia não mudou de nível nem de preço |
| Parede | Novo tipo `wall_decor`, na mesma tabela dos móveis: `(x, y)` é a casa ao pé da parede e a rotação diz qual (0 = direita, 90 = esquerda) | Sem migração, e comprar, mover, vender e desfazer são os mesmos. Descartado: tabela própria, que duplicaria tudo isso |
| Preço da parede | 150 a 240 moedas por ponto de decoração até o nível 18 | Não ocupa piso, como as portas (150 a 630). Um vaso custa 30 por ponto, mas toma o lugar de uma mesa |
| Bônus por linha completa | Fora | Não foi pedido, e obrigaria a decorar de um jeito só |
| Símbolos da linha Indiana | Só ofício e natureza: entalhe, latão, estampa de bloco, flores, elefante de tecido | Sem divindades nem símbolos religiosos usados como enfeite |

**Arte:** definitiva nas 37 peças desde 2026-12-23. Peça futura sem arte espera em `catalog/content/awaiting-art.ts`, e um teste
avisa quando os arquivos chegarem. As costas das cadeiras industrial, retrô, indiana e gala são definitivas desde 2026-12-23, aprovadas pelo usuário.

**Arte antiga trocada:** o fogão industrial passou de cinza-azulado a ferro preto, para
não parecer o fogão simples, e o piso de mármore perdeu as manchas. Piso de madeira,
ladrilho, tijolinhos e parede listrada ganharam textura no lugar das cores chapadas.

**Efeito no equilíbrio:** nenhum número antigo mudou, e o teto de +50% da decoração
segue o mesmo. Fica mais fácil chegar a ele sem gastar piso, por mais moedas. Não foi simulado.

## 2026-12-22 — Portas compráveis, que contam como decoração

**Problema:** a porta vermelha com latão ficou bonita, mas destoava da
lanchonete simples do começo.

**Decisão** (pedida pelo usuário): a porta vira um estilo da lanchonete, como
piso e parede. Todos começam com uma porta simples de madeira; a vermelha foi
para a loja, junto de outros quatro modelos.

| Porta | Nível | Preço | Decoração |
|---|---|---|---|
| Simples | início | grátis | 0 |
| De fazenda | 5 | 900 moedas | +6 |
| Vermelha com latão | 8 | 2.500 moedas | +10 |
| Retrô | 11 | 5.000 moedas | +14 |
| De vitral | 14 | 10.000 moedas | +18 |
| De gala | 18 | 20 Grãos de Ouro | +25 |

**Por que tão caras:** a porta não ocupa piso e só uma conta por vez, então é
um ganho que móvel nenhum dá. Vasos somam os mesmos pontos por muito menos
moedas, mas tomam lugar de mesas. O teto de 50% da decoração não mudou.

**Como:** `Surface` no catálogo passou a ser piso, parede ou porta; a posse
fica na mesma tabela (`cafe.owned_surfaces`) e a porta em uso em
`cafe.cafes.door_key`. Quem já jogava recebeu a porta simples.

**Alternativa descartada:** porta como móvel posicionável (exigiria regras de
parede na grade, e sempre haveria exatamente uma).

## 2026-12-22 — Editor de layout por manipulação direta

**Problema** (relatado pelo usuário): editar, girar, reposicionar e
selecionar era ruim. Mover pedia selecionar → "Mover" → clicar no destino,
nada indicava o que seria clicado, a área de clique era uma caixa maior que o
desenho, cada ação esperava o servidor e comprar 4 cadeiras pedia abrir a
loja 4 vezes.

**Decisão:** arrastar o móvel direto na cena, com contorno no que está sob o
mouse, clique pelo desenho (alfa do sprite), ações junto do selecionado,
atalhos, desfazer e compra em série. Regras em GDD §8.

**Mudanças otimistas só no layout:** mover, comprar e vender aparecem na hora
e vão ao servidor uma a uma, em ordem (`use-layout-queue`). O servidor segue
decidindo: mudança recusada some da tela com o motivo num aviso. O saldo do
HUD só muda com a resposta. Sem conexão, a fila guarda a mudança e tenta de
novo (repetir é seguro: a casa já está ocupada ou o item já saiu). As ações da
cozinha continuam esperando.

**Alternativas descartadas:** salvar tudo no "Concluir" (perde trabalho ao
fechar a aba e exige validar um lote inteiro); no toque, arrastar qualquer
móvel sem selecionar antes (com a lanchonete cheia não sobraria onde arrastar
a câmera).
