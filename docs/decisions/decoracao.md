# Decisões: Móveis, decoração e editor

[Índice de decisões](../decisions.md). Mais recente no topo.

## 2026-12-28 — Melhorias na loja, e o Baú em Decorar

**Ideia do usuário:** conforto e garçons têm algo em comum, como upgrades. A ampliação também: os três se compram em ordem, liberam por nível, valem para a casa toda e não vão para a sala.
Resolve o "em aberto" de [Loja com 7 seções](interface.md#2026-12-23--loja-com-7-seções-e-os-tipos-em-abas) e substitui o lugar do Baú, da Ampliação e do Conforto nela.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Melhorias | Seção nova, a primeira depois do evento: Equipe, Ampliação e Conforto, na ordem em que aparecem no jogo | O conforto é o que mais aumenta a renda, e era a terceira aba de Mesas e cadeiras |
| Equipe | Um card para o próximo garçom e um para cada um que já trabalha na casa | O mesmo formato do conforto |
| "Reforma" | Vira "Pisos e paredes" (pisos, paredes, portas) | Ao lado de "Melhorias", os dois nomes diriam a mesma coisa |
| Baú | Sai da loja e ganha janela própria, aberta por Decorar | Não vende nada, e quem ganhava um presente tinha de ir à loja para achá-lo |
| Evoluir fogão | Continua no fogão | Vale só para aquele, não para a casa |
| Boost de XP | Continua na Despensa | Ele se gasta, e melhoria é para sempre |
| Bolinha de novidade | Some quando a aba é aberta, lembrada por navegador. O selo "Novo" da peça fica até o próximo nível | Ficava o nível inteiro: com várias acesas, nenhuma dizia nada |
| Onde a loja abre | Onde o jogador pediu ou o cartão da missão manda, depois em novidade não vista e, sem nenhuma, na última aba. Antes, sempre em Fogões | Fogão se compra pouco |
| Celular | A fila de seções deixa a próxima cortada na borda | Cabiam 4 exatas, e nada dizia que havia mais |

## 2026-12-27 — Troféus: peças raras que o jogo dá

**Pedido do usuário:** peças raras, dadas pelo jogo a poucas pessoas, que ninguém perca por acidente.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Troféu e presente | São coisas separadas. Troféu é o que a peça é (`content/trophies.ts`); presente é um dos jeitos de ela chegar | Um troféu de conquista, no futuro, usa as mesmas regras e só chega de outro jeito |
| Perder | Não se vende nem se joga fora, e quem recusa é o servidor | Pedido do usuário: sem risco de acidente. Zerar o preço, como nas lembranças, ainda deixaria jogar fora |
| Decoração | 20 pontos além do limite da sala, para sempre | Sempre vale a pena expor, sem desequilibrar: são 2% de popularidade por troféu. A conta é a das peças de evento |
| Borda dourada | Só em troféu, desenhada pelo jogo, e engrossa com o mouse em cima | Nas lembranças tinha sido descartada para guardar o destaque. Dentro do PNG, primeira versão, descartada (usuário): não engrossaria. A cena usa o mesmo contorno de quando o mouse passa em uma peça; a loja e a foto da lanchonete desenham o delas |
| Entrega | À mão, no banco, como presente com assinatura no lugar do remetente | São poucos: não paga uma tela. Uma conta falsa para o jogo apareceria entre os vizinhos |
| Nome, assinatura e recado | Só no banco | O repositório é público, e isso é de quem ganha |

## 2026-12-26 — Quantos móveis cabem na sala, e comprar um de cada vez

**Problema** (levantado pelo usuário): a compra em série deixava comprar sem querer mais do que se precisa, e nada impedia uma sala só de cadeiras.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Compra | Uma peça por vez, com "Comprar outra" na barra. Substitui a compra em série de [Editor de layout por manipulação direta](#2026-12-22--editor-de-layout-por-manipulação-direta) | Pedido do usuário. Sem o botão, voltaria o problema de abrir a loja 4 vezes para 4 cadeiras |
| Cadeiras | Até 7 por garçom, mais 7 | A folga completa mesas e prepara a sala para o próximo garçom |
| Mesas | Metade das cadeiras | Permite uma sala inteira de mesas para dois |
| Fogões e balcões | 20 e 30 | Até 20 fogões é o que as contas de balanceamento cobriram |
| Enfeites | Sem limite. Os 10 de cada modelo, pensados antes, descartados | A decoração já para de somar no que a sala comporta ([Todo estilo decora igual](#2026-12-25--todo-estilo-decora-igual-e-o-conforto-vira-a-progressão-da-casa)): encher de plantas é só gosto |
| O que conta | Só a sala. Contar o baú descartado | O usuário quer guardar outras coleções. E serve para uma segunda lanchonete: cada uma com os seus garçons e o seu limite |
| Cadeira sem garçom | Avisa antes, e deixa comprar | Pedido do usuário: às vezes se quer completar a mesa por beleza |
| Trocar com o baú | Soltar uma cadeira ou mesa em cima de outra, mesmo com a sala cheia | Sem isso, trocar de coleção pediria guardar as antigas uma a uma. Fogão e balcão ficam de fora: podem ter comida |
| Pontos de decoração | Não mudam | Cada peça já vale um número fixo desde o dia 25 |

**Custo aceito:** com a sala cheia, a loja não vende cadeira nem para pôr no lugar de outra: é preciso guardar uma antes, ou usar a troca no lugar.

## 2026-12-26 — Peça de evento custa o mesmo para todos

**Problema** (levantado pelo usuário): é chato pagar mais caro que outro jogador só por ter um nível mais alto. E o preço crescia mais rápido que a renda:
ele seguia as moedas ganhas por nível, que sobem em boa parte porque os níveis demoram mais.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Preço | O do catálogo, em qualquer nível. Substitui o que restava de [Peça de evento cresce com o nível](#2026-12-24--peça-de-evento-cresce-com-o-nível) | Todo o resto da loja já é assim |
| Pontos | Sem mudança: 20 por peça diferente, além do limite da sala, enquanto o evento dura | Uns 11% de renda com a coleção completa, em qualquer nível a partir do 15. Uma nota maior dentro do limite descartada: a sala cheia ganharia só uns 2%, e o jogador teria que tirar enfeites de que gosta |
| Quem pagou mais | Recebe a diferença, com um aviso que abre uma vez | Um jogador, 26.100 moedas |
| Próximos eventos | Uma ou duas peças mais caras em níveis altos, com preço igual para todos | Quem está na frente também precisa de novidade |
| Renda | Sem mudança | Por hora, ela sobe cada vez menos: quadruplica do nível 15 ao 30, e só uns 30% do 45 ao 60. O que falta é em que gastar depois do conforto do 58 |

**Conta** (sala bem montada, 4 estrelas e sempre com comida; coleção de Natal completa, em moedas):

| Nível | Renda por hora | Preço, antes → agora | Horas para se pagar, antes → agora |
|---|---|---|---|
| 15 | 14 mil | 58.500 → 58.500 | 33 → 33 |
| 30 | 57 mil | 234.000 → 58.500 | 36 → 9 |
| 45 | 108 mil | 526.500 → 58.500 | 45 → 5 |
| 60 | 142 mil | 936.000 → 58.500 | 61 → 4 |

**Custo aceito:** em nível alto, a coleção fica barata. No 45, a economia é de umas 4 horas de renda, uma vez só.

## 2026-12-25 — Cadeira e balcão de fazenda, para a Caseira ficar completa

**Problema:** a Coleção Caseira só tinha a cadeira e o balcão simples, que não somam decoração. Quem ficava só com ela perdia de 8% a 12% da popularidade. Resolve
o "custo aceito" de [Todo estilo decora igual](#2026-12-25--todo-estilo-decora-igual-e-o-conforto-vira-a-progressão-da-casa).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Cadeira de fazenda | Nível 7, 800 moedas: madeira clara, almofada xadrez verde e creme | Preenche o vão entre a de plástico (4) e a estofada (10). Versão verde lisa com um coração vazado descartada: parecia a cadeira de madeira pintada de verde |
| Balcão de fazenda | Nível 8, 3.500 moedas: verde-sálvia com um X creme | Entre o reto (1.500) e o de mármore (6.000) |
| Mesa redonda | Do nível 3 para o 7 | Cadeira nova chega com uma mesa da coleção. E ela, de 1.600, vinha antes da mesa reta, de 900 |
| Quadro de flores | Do nível 7 para o 3 | Toma o lugar da mesa, e o 7 não fica com três peças da mesma coleção |
| Balcão de mármore | Do nível 8 para o 9 | Um balcão novo por nível, mais perto da mesa e da cadeira do Bistrô (10) |
| Preços dos outros | Não mudam | As peças novas cabem nos vãos que havia. Quem já tem uma peça que subiu de nível fica com ela |
| Presente ou reembolso a quem já decorou | Nenhum além do que a migração já faz | Nenhum dos 4 jogadores tem peça que ficou mais barata, e a renda de nenhum cai no dia da mudança, com o conforto de graça e a inauguração mais longa |

## 2026-12-25 — Todo estilo decora igual, e o conforto vira a progressão da casa

**Problema** (levantado pelo usuário): a peça mais cara decorava mais. Quem gosta da Moderna ou do Bistrô era castigado por ficar nela, e todos eram empurrados
a trocar a sala a cada leva. No nível 30, uma sala só Moderna ganhava 42% menos que a melhor, e os enfeites somavam sem parar: compensava encher a sala
de peças de todas as coleções.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Nota das peças | Sai do jogo: peças do mesmo tipo somam o mesmo, qualquer que seja o preço ou o estilo, e as simples do começo não somam | O jogo já fazia assim no fogão ("o bônus é do nível, nunca do modelo") e no conforto. Subir até um patamar por preço descartado: a Moderna, a mais barata, ficaria abaixo dele. Uma brecha de 3% para as peças de luxo descartada: o usuário pediu para parar de premiar o estilo mais caro |
| Cada peça conta sozinha | Cadeira 3 pontos, mesa, balcão e fogão 10, enfeite 20, piso, parede e porta 50. Substitui a média de cada tipo | Pedido do usuário: uma cadeira nova não mudava nada, porque só contava a média delas |
| Pontos 10 vezes maiores | 10 pontos são 1% de popularidade | Ideia do usuário, como já foi com as moedas e o XP: uma cadeira valeria 0,3, e a decoração é sempre um número inteiro |
| Quantas contam | Cadeiras, de 21 na sala 10×10 a 56 na 20×20 (as que os garçons dão conta de atender); 5 mesas, 5 balcões e 5 fogões; enfeites, iguais ou não, até o lado da sala menos 4. Substitui "só as 2 primeiras iguais" | Sem fim, compensaria encher a sala de cadeiras e vasos. Cinco de cada cabem em qualquer jeito de jogar: poucas mesas grandes ou muitas pequenas. As salas dos vizinhos do jogo têm de 12 a 41 enfeites, mas só de 3 a 14 contavam |
| Curva `0,31 × ln(1 + pontos / 20)` | Sai. Os pontos somam direto | Só fazia sentido com pontos sem limite. Substitui [Decoração sem teto](#2026-12-23--decoração-sem-teto-e-o-cliente-encantado) |
| Conjuntos | Valem um enfeite a mais, dentro do limite | Seguem como uma descoberta simpática, sem obrigar ninguém a ter peças de outro estilo |
| O que cresce com os níveis | O conforto da casa: de 2 para 16 melhorias, do nível 12 ao 58, de 5% cada, e segue no mesmo passo | Vale com qualquer estilo. Compensar no preço dos pratos descartado: teriam que render de 12% a 34% mais, e quem entra 1× por dia ganharia bem mais que os outros |
| Preço do conforto do nível 40 em diante | Salta de 1,9 para 3,5 milhões, e chega a 9 | Depois da última ampliação, é a única compra grande: com os preços no mesmo passo, sobravam de 6 a 21 milhões no nível 52. O ritmo não muda |
| Ensinar o conforto | Missões "Casa confortável" (a primeira melhoria, nível 12) e "Ninguém quer ir embora" (5 melhorias), e o card de clientes/h diz qual está à venda | Virou o que mais aumenta a renda, e nada no jogo dizia: quem nunca abria a aba levava uns 30% mais dias |
| Mostrar o conforto | Um card por melhoria, com figura própria: as quatro próximas e as que a casa já tem | Pedido do usuário: com um card grande só para a próxima, parecia haver apenas duas |
| Pontos na loja | Todo card mostra os da peça; apagados quando a sala já tem todas as que contam | Esconder o número de quem já tem a sala cheia parecia defeito (reclamação do usuário) |
| Coleções ricas | Cadeira, mesa, balcão e fogão da Gala, da Jardim e da Clássica (e o esmaltado) a cerca de 1/4 do preço; piso, parede, porta e enfeites de luxo, à metade | Sem a vantagem, o preço é só pelo visual. Reformar a sala inteira custava de 1 a 2 níveis de moedas nas outras coleções, e de 3,6 (Gala) a 6,1 (Clássica) nessas. Agora, de 1 a 2 em todas |
| Dar mais moedas | Não | Depois de fogões, salas, garçons e conforto, já sobra boa parte do que se ganha. O preço é que estava fora |
| Trocar no lugar | Também mesa e cadeira, uma ou todas as iguais. O fogão troca de modelo sem perder o nível | Eram até 56 cadeiras, uma a uma. Substitui "o fogão evoluído só se troca vendendo" |
| Ver na sala | A troca, o piso, a parede e a porta aparecem na sala antes de pagar | Experimentar é a graça, e não pode custar |
| Peça de evento | Cada peça diferente soma mais 20 pontos, além dos limites, enquanto o evento dura; depois, conta como qualquer outra. O preço continua crescendo com o nível | Substitui [Peça de evento cresce com o nível](#2026-12-24--peça-de-evento-cresce-com-o-nível) nos pontos: com a sala limitada, elas dariam uns 30% de renda no nível 42 |
| Desafio "Sala com estilo" | Conta também o que está no baú | Não pode obrigar ninguém a mudar a sala |
| Quem já joga | Recebe a diferença de preço das peças que tem e, de graça, o conforto que o seu nível já libera | Ninguém perde clientes nem moedas de um dia para o outro |

**Custo aceito:** comprar uma peça nova deixa de ser uma vantagem, e é só gosto. A Coleção Caseira não tem cadeira nem balcão além dos simples: quem fica só com ela perde de 8% a 12% da popularidade, até haver uma cadeira e um balcão novos nesse estilo.
O ritmo está em [A nota da casa mede o cardápio](salao.md#2026-12-25--a-nota-da-casa-mede-o-cardápio-e-a-lanchonete-não-fecha-mais).

## 2026-12-24 — A cor se escolhe na compra

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Pintar cadeira e mesa | Sai do jogo. Quem quer outra cor compra outra peça, e pode vender a antiga por metade | Pedido do usuário: a cor é uma escolha da compra. Substitui "Cor da cadeira" em [Mais pisos, cores para escolher](#2026-12-23--mais-pisos-cores-para-escolher-e-a-revisão-dos-preços) e a pintura grátis da madeira |
| Quem já pintou | Fica com as peças na cor em que estão | A sala de ninguém muda sozinha |
| Piso e parede | Compra uma cor de cada vez: a primeira pelo preço cheio, cada outra por 20%. Substitui "Comprou uma, tem todas" | Ideia do usuário: só se usa uma por vez. E, ao contrário da cadeira, não se revende: preço cheio seria dinheiro perdido para ganhar zero pontos |
| Avisar o jogador | Nem o desconto nem a cor fixa aparecem em texto | Pedido do usuário: ele percebe na hora que ficou mais barato |
| Missões | Outra cor não conta como compra de piso ou parede | Seria um jeito barato de cumprir |
| Quem já tinha comprado | Fica com todas as cores, por migração | A nota da versão prometia que o piso "já vem com todas" |

## 2026-12-24 — A parede com molduras fica clássica, e o papel de raminhos muda só o fundo

**Problema** (levantado pelo usuário): o lambri é mais bonito que a parede com molduras, que custava e valia mais, e nenhuma das cores dela parecia clássica.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Preço e pontos | Trocam entre si: o lambri (nível 14) passa a 20.000 moedas e +16, e as molduras (nível 13), a 15.000 e +13 | O mais bonito, que também chega depois, é o que vale mais |
| Desenho das molduras | Continua um painel por casa, agora com cantos recortados e friso no alto | O quadro cai no meio da moldura. Folhas de gesso no topo do painel, testadas e tiradas a pedido do usuário. Painel largo e estreito alternados, testado e descartado: o quadro ficava em cima da borda |
| Cores das molduras | Entram Off-white (a de fábrica) e Marfim; sai o Rosé; Sálvia, Azul e Grafite ficam mais acinzentadas | Pedido do usuário para as duas claras e o rosé. Tons acinzentados são os de parede antiga |
| Quem já usa | A sálvia continua sálvia, e o rosé vira marfim, por migração | O marfim é a mais próxima das que ficaram |
| Papel de raminhos | Creme (o de sempre) ou Off-white no fundo, sempre com lambri de madeira. Sai a versão de lambri branco | Pedido do usuário. Quem usava a de lambri branco passa para o fundo off-white, porque a chave é a mesma |

## 2026-12-24 — Vender direto do baú

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Venda | O card do baú ganha "Vender", com a mesma confirmação e a mesma metade do preço da venda na sala | Pedido do usuário. Antes era preciso pôr a peça de volta na sala, com espaço livre, só para vender |
| Várias iguais | A confirmação oferece "Vender 1" ou "Vender todas" | O baú junta as iguais em um card: vender dez cadeiras uma a uma cansaria |

## 2026-12-24 — A parede de palácio deixa o vinho: champanhe e verde-escuro

**Problema** (levantado pelo usuário): com o piso já claro, os painéis vinho da parede repetiam o veludo das cadeiras, e a sala Clássica ficava monótona.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Cores | Champanhe (a de fábrica, também na foto da loja) e Verde-escuro. Só muda o tecido dos painéis: colunas, ouro, nível, preço e pontos são os mesmos | Escolha do usuário, que viu seis cores na sala. Creme, sálvia e azul-claro descartados |
| Vinho | Sai do jogo. Quem usa a parede passa para a champanhe, sem migração, porque a chave é a mesma | Pedido do usuário. Diferente do piso, em que o vinho continua como opção |

**Como:** `art/recolor.mjs`, a partir de `art/source/parede_palacio_vinho.png`, que o jogo não carrega.

## 2026-12-24 — O mármore xadrez vem em 5 cores, e a de fábrica é a Siena

**Problema** (levantado pelo usuário): na sala Clássica, o vinho do piso era quase o do veludo da cadeira, e os assentos sumiam no chão.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Cores | Siena, Vinho, Preto, Verde imperial e Azul, com o mesmo nível, preço e pontos | O usuário viu as cinco na sala e gostou de todas. Mudar a cor da cadeira descartado: o veludo vinho é a cara da coleção |
| Cor de fábrica | Siena, também na foto da loja | Escolha do usuário. É clara: o veludo e o mogno se destacam, e combina com o ouro e o creme da parede |
| Quem já usa o piso | Continua com o vinho, por migração, e ganha as outras cores | A sala de ninguém muda sozinha |

**Como:** `art/recolor.mjs`, a partir do PNG vinho.

## 2026-12-24 — Peça de evento cresce com o nível

**Problema** (levantado pelo usuário): todo mundo vive o mesmo evento, cada um em um nível, e o jogo não acaba. Com números fixos, a Coleção de
Natal rendia +4,8% no nível 15, mas só +1% no 30 e +0,6% no 42, e custava de 41% a 5% das moedas do nível.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Regra | Do nível 15 em diante, os pontos e o preço em moedas são multiplicados por `(nível / 15)²`: ×1,8 no 20, ×4 no 30, ×7,8 no 42. Vale para todo evento | As moedas de um nível e os pontos da sala crescem quase nesse ritmo, então uma conta só serve para os dois. Até o 15, o nível de cada peça já segura o excesso |
| Qual nível conta | O de agora, do dono da sala | Travar no da compra descartado: duas árvores iguais valeriam diferente na mesma sala, compensaria esperar para comprar, e seria preciso guardar o valor de cada peça |
| Diamantes | O preço não muda (trenó: 8); os pontos, sim | Um Diamante vale o mesmo em qualquer nível |
| Venda | Devolve metade do preço **do catálogo**, o de até o nível 15 | Com o preço do nível, daria para comprar a poltrona por 15 mil no 15 e vender por 30 mil no 30 |
| Depois do evento | Nada muda: de 1 a 3 pontos | O valor não se acumula em um jogo sem fim |
| Quando | Já neste Natal, no segundo dia | Quem comprou ganha os pontos maiores sem pagar a diferença |

**Conta** (aproximada, sem o robô: sala com uma de cada peça permanente já liberada, uma de cada peça de Natal, sem a porta e com um pisca-pisca só):

| Nível | Renda a mais, antes → agora | Custo da coleção, em % das moedas do nível, antes → agora |
|---|---|---|
| 15 | +4,8% → +4,8% | 41% → 41% |
| 20 | +3,3% → +5,5% | 21% → 37% |
| 30 | +1,0% → +3,7% | 9% → 37% |
| 42 | +0,6% → +3,9% | 5% → 38% |

Em uma sala com metade dos pontos, o ganho é quase o dobro.

**Custo aceito:** em nível alto, vender uma peça de evento devolve bem menos da metade do que ela custou, e o aviso de venda diz isso. A porta de Natal
continua abaixo das melhores permanentes (48 pontos contra 65 no nível 30): é escolha de visual. E, se o jogador sobe de nível bem na hora da compra,
paga o preço do nível novo.

## 2026-12-24 — Piso e parede do 5 ao 20 na mesma régua de preço

**Problema** (revisão pedida pelo usuário): do nível 5 ao 19 o piso só ia de 4 a 10 pontos, e saltava para 30 no 21. Como o novo toma o lugar do
anterior, cada um somava só de 1 a 3 pontos (o Ladrilho de Jaipur, +0,09% de renda).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Notas até o 20 | Mesmo preço, mesma nota: 5 mil, 5; 7 mil, 8; 8 e 9 mil, 9; 12 mil, 11; 15 mil, 13; 20 mil, 16; 25 mil, 20; 50 mil, 24. Preços iguais | A subida fica contínua até os 30 do taco |
| Cafeteira de cobre | 20 → 24 | Custa 200 mil e ocupa piso, e valia o mesmo que o relógio de sol, de 120 mil e de parede |
| Curva | Continua `0,31 × ln(1 + p / 20)` | O bônus cresce bem até o 30 (+50% no 10, +75% no 20, +111% no 30). Mais forte, aceleraria o jogo inteiro |
| Notas dos pisos do 31 ao 36 | Ficam | Subir não resolve: um continua tomando o lugar do outro. Faltam peças que somam |

**Conta** (melhor peça de cada tipo e um enfeite de cada, em moedas, fogões sem evoluir, salão com comida de sobra): a renda sobe no máximo 1,7%, entre
os níveis 5 e 21, e 0,2% do 22 ao 30. O ritmo não foi simulado com o robô.

**Custo aceito:** o taco (21) e os arcos (22) passam a somar menos sobre o anterior: +1,5% → +0,7% e +1,3% → +0,5% de renda.

**Para a próxima leva:** cada nível do 31 ao 37 traz no máximo +0,4% de renda, e do 43 em diante não há peça nova, embora haja pratos até o 52. Enfeites
com nota perto de `42 × 1,09^(nível − 30)` trazem cerca de +1% cada (54 pontos no 33, 153 no 45).

## 2026-12-23 — A decoração vale dos dois lados

**Problema** (levantado pelo usuário): o cliente encantado era uma regra a mais para explicar. E cliente a mais só ajuda quem tem comida
sobrando.

**Decisão** (ideia do usuário): o bônus se divide em duas partes iguais, `√(1 + bônus)`. Uma traz clientes, a outra aumenta o que cada
um paga e o XP que dá. Substitui "Cliente encantado" da [decisão de baixo](#2026-12-23--decoração-sem-teto-e-o-cliente-encantado); a curva
e as notas ficam. Os corações e os elogios continuam na cena, só como enfeite.

| Alternativa descartada | Motivo |
|---|---|
| Raiz só nas moedas, sem XP | Quem decora ainda ficaria até 7% atrás no nível 30 |
| Ingredientes 40% mais baratos | O limite é o tempo de fogão, não o dinheiro: 1% a 4% menos dias |
| Fogões pela metade do preço | Quase nada, pelo mesmo motivo |
| Pratos de 6 h ou mais rendendo 20% a mais | Aliviaria quem entra pouco (uns 15% menos dias), mas a raiz já faz isso |

**Conta** (simulador do jogador médio, com o [XP e os temperos novos](economia.md#2026-12-23--pratos-de-moedas-pratos-de-xp-e-temperos-em-escada);
sem poções, boost nem vizinhos):

| Ritmo | Dias até o 42, antes | Agora | Decorar × nunca decorar, até o 30 |
|---|---|---|---|
| 1× por dia | 72,3 | 63,7 | −9% |
| 2× por dia | 33,3 | 29,6 | −8% |
| A cada 3 h | 23,5 | 21,3 | −10% |
| A cada 1 h | 18,2 | 18,9 | −15% |
| 2 h por noite | 47,4 | 47,8 | −11% |
| A cada 10 min | 13,2 | 17,4 | −27% |

**Custo aceito:** o salão fica menos cheio (no nível 42, de uns 758 para 505 clientes por hora), e quem joga sem parar demora mais. As
missões de clientes do meio para a frente baixaram junto: 500 → 450, 2.000 → 1.700 e 20.000 → 15.000.

## 2026-12-23 — Decoração sem teto e o cliente encantado

**Problema:** `p / (p + 80)` nunca passa de +100%. É a curva de armadura dos jogos, que serve para o que não pode chegar a 100%.
Aqui os níveis não acabam: do 30 em diante, uma peça cara trazia cerca de 1 cliente por hora. Além disso, decorar **atrasava** quem
entra poucas vezes por dia, em até 15% até o nível 30: o dinheiro saía da cozinha, e cliente a mais não ajuda quem já vende tudo.

| Tema | Decisão | Motivo |
|---|---|---|
| Curva | `0,31 × ln(1 + p / 20)` | Coincide com a antiga até uns 80 pontos (+50%) e nunca para de crescer: dobrar os pontos soma uns 21 pontos percentuais. Substitui o `p / (p + 80)` que as decisões de baixo mantinham |
| Notas | Do nível 21 em diante crescem uns 9% por nível; preços iguais | A peça cara passa a trazer de 4 a 5 clientes por hora |
| Cliente encantado | Um quarto do bônus é a parte dos clientes que paga em dobro e dá XP em dobro | Decorar passa a valer por porção vendida, que é o que limita quem entra pouco |
| XP por nível | Veja [progressão](progressao.md#2026-12-23--mais-xp-por-nível-para-a-decoração-não-acelerar-o-jogo) | Compensa o XP dos encantados |

**Alternativas descartadas**

| Ideia | Motivo |
|---|---|
| XP extra em toda venda | O usuário achou pouco claro: "qualquer buff inteiro dobra" o que se ganha. Assim o dobro só vem de um cliente que se vê na cena |
| Só gorjeta, sem XP | Quem entra 1× por dia ainda ficaria 11% atrás no nível 30 |
| Curva mais forte (`0,40 × ln(1 + p / 32)`) | 1 cliente por hora a mais por peça e o jogo mais rápido para quem já é rápido |
| Sortear os encantados | A simulação é determinística: a fração fica guardada, como a das chegadas |

**Conta** (simulador do jogador médio, que falta a visitas e erra; sem temperos, poções, boost nem vizinhos), dias até o nível 42:

| Ritmo | Antes | Agora | Agora, sem decorar nada |
|---|---|---|---|
| 1× por dia | 73,9 | 74,0 | 79,0 |
| 2× por dia | 34,0 | 33,9 | 36,5 |
| A cada 3 h | 24,6 | 23,9 | 27,0 |
| A cada 1 h | 19,9 | 18,5 | 23,3 |
| 2 h por noite | 50,9 | 49,9 | 55,0 |
| A cada 10 min | 13,4 | 13,2 | 24,0 |

No nível 42, o bônus vai a uns +120%, e o saldo fica entre 0,8 e 1,7 milhão (de 0,4 a 1,2 milhão antes, na mesma escala).

**Para a próxima leva:** do 31 ao 37 faltam cadeira, mesa, balcão e enfeites, e a sala quase não cresce. Peça nova segue a régua
`30 × 1,09^(nível − 21)` para piso, parede e porta.

## 2026-12-23 — Clássica vira a coleção mais rica; entram Moderna, Bistrô e Jardim

**Problema** (levantado pelo usuário): faltam mesas e cadeiras, baratas no começo e ricas depois. E o clássico, gosto de quem tem dinheiro,
era uma das primeiras coleções.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Peças clássicas de antes | Viram a coleção **Bistrô**, com o mesmo nível, preço e nota | Já tinham cara de bistrô, e o lugar delas na loja segue preenchido. Subir o nível delas descartado: seria preciso preencher do 8 ao 16, e quem já as tem as veria trancadas |
| Clássica | A mais rica, do 21 ao 42. Ficam taco, pêndulo, piano, porta entalhada e marchetaria; entram mármore xadrez, mesa, cadeira, balcão, parede e porta | Pedido do usuário. Do 36 em diante, porque o jogo não tem fim: apertar tudo até o 35 descartado |
| Moderna | A mais barata, do 1 ao 6: tudo reto, em MDF, plástico branco e tons neutros, com o vaso de planta | Ideia do usuário, como crítica à casa atual. Só em cinza, branco e preto descartado por ele: faltavam o MDF e a cadeira de plástico. É barata, mas não feia: a graça é ser comum. A Industrial no lugar da Clássica descartada: o Bistrô já resolve |
| Parede com MDF | Do nível 1 para o 6, com o balcão moderno: 100 → 500 moedas, 1 → 5 pontos | O usuário achou que ela merecia mais |
| Parede listrada | Do nível 7 para o 2, com o piso xadrez: 400 → 250 moedas, 4 → 3 pontos, como a de bolinhas | É simples demais para decorar mais que elas (usuário). No 8, com a jukebox, descartado: esvaziava o 7 |
| Cadeira clássica | A primeira versão, só com a frente corrigida: o medalhão centrado entre as duas colunas | De frente, ele pendia para um lado e cobria uma coluna, que parecia um chifre. Sem as colunas descartada pelo usuário: ficava feia |
| Jardim | Mesa e cadeira no 29 e porta no 30, com fonte, calçada, jardim vertical e ipês, que eram avulsos | Mais uma opção de mesa e cadeira, e as avulsas já combinavam |
| Madeira pintada | Cadeira e mesa do começo em 5 cores, desde o nível 1, com pintura grátis | Pedido do usuário: opções baratas no começo |
| Mesa redonda | Vai para a Caseira e desce do nível 4 para o 3 | Abre espaço para a Moderna no 4 |
| Limite de novidades | Média de 4,5 → 4,6 em 5 níveis seguidos | Para caber o balcão moderno no 6 |
| Peça paga em Diamantes | Decora mais que as do seu tipo até alguns níveis depois, e não para sempre. A porta de palácio (28, no nível 42) passa a de gala (25, no 22) | Sem fim de jogo, uma peça do nível 22 não pode ser o teto de todas as que vierem |
| Preços do 36 em diante | Piso 85 mil, parede 90 mil, porta 110 mil | Cada um custa menos do que o nível dele rende, com os pratos de hoje (88, 111 e 123 mil) |
| Desafio "Sala com estilo" | Quem tinha o da Clássica passa a ter o do Bistrô, por migração. Cores da mesma peça contam uma vez | Senão pediria peças que o jogador ainda não pode comprar, ou se cumpriria só pintando cadeiras |

**Custo aceito:** os pratos vão até o nível 35, então do 36 em diante estas peças são a única novidade até a próxima leva de receitas.

## 2026-12-23 — Oito estilos novos de parede

**Problema** (levantado pelo usuário): parede chega devagar, e cor não basta: faltam estilos diferentes. Eram 5 além da creme.

| Parede | Nível | Moedas | Pontos | Coleção | Cores |
|---|---|---|---|---|---|
| Papel de bolinhas | 4 | 250 | 3 | Caseira | 3 |
| Papel de raminhos | 11 | 700 | 6 | Caseira | 2 |
| Parede com molduras | 13 | 2.000 | 9 | Clássica | 4 |
| Azulejo de metrô | 20 | 5.000 | 12 | Industrial | 3 |
| Arcos anos 70 | 22 | 15.000 | 15 | Retrô | 3 |
| Painel ripado | 28 | 35.000 | 20 | avulsa | 3 |
| Jardim vertical | 30 | 45.000 | 22 | Jardim | 2 |
| Ipês em flor | 33 | 60.000 | 24 | Jardim | 1 |

- **Níveis:** até o 20, cada uma forma par com uma peça da mesma coleção, porque ali já se chega ao limite de novidades.
  Depois, enchem os níveis sem piso novo.
- **Preço:** a mesma regra dos pisos. Mais cara decora mais, contando as que já existiam, e nenhuma custa mais do que o nível dela rende.
- **Arte:** todas em SVG, com cores por código.
- **Plantas miúdas:** a primeira versão tinha folhas grandes (Papel de folhagens, Mata tropical e Ipês em flor), e o usuário achou enfeitada demais. Viraram
  raminhos discretos, um muro de folhas pequenas e uma copa de ipê de flores miúdas, os três com lambri embaixo. Trocadas antes de publicar; as
  duas primeiras com chave nova. Ipê cobrindo a parede toda descartado: ficava poluído.
- **Cimento queimado:** é uma cor da "Parede com MDF", da Moderna. A parede inteira de cimento puxava a sala para a Industrial, e na
  própria Industrial, com o piso de cimento, ficava tudo cinza.
- **Arcos:** com um véu da cor do papel. Na força total, chamavam mais atenção do que os móveis.

**Custo aceito:** a parede de maior nota deixa de ser a da Gala, como já aconteceu com o piso.

## 2026-12-23 — Mais pisos, cores para escolher e a revisão dos preços

**Problema** (levantado pelo usuário): pouca coisa para personalizar em alguns níveis, e quase nada de decoração depois do 30.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Pisos novos | 9, nos níveis 5, 8, 17, 24, 27, 31, 32, 34 e 35. Os mais trabalhados no fim, com as maiores notas | Pedido do usuário. Nos níveis 5, 8 e 17 cada um forma par com uma peça da mesma coleção, porque ali já se chega ao limite de novidades |
| Cor | Só gosto: mesmo nível, preço e nota. Um card na loja, com bolinhas | Um card por cor encheria a loja e o "Novo" de cada nível |
| Cor de piso e parede | Comprou uma, tem todas | Cobrar por cor desanima experimentar, e experimentar é a graça |
| Cor da cadeira | Pintar é grátis, uma ou todas de uma vez | Recomprar até 56 cadeiras só pela cor seria castigo |
| Enfeites | Sem cores | Só contam as 2 primeiras iguais: cada cor passaria por peça diferente e renderia mais pontos |
| Preço dos pisos do fim | 50, 55, 65 e 80 mil (colmeia, calçada, marchetaria e mosaico). A proposta era 50, 60, 70 e 85 | Teto novo: nenhum custa mais do que o nível dele rende. Com 60 e 85 mil, dois passavam |
| Preço de antes | Nenhum mudou | Do nível 11 ao 20, piso e parede custam só de 5% a 18% do que o nível rende, mas é quando as ampliações levam 12, 30 e 80 mil. Depois, o taco, o mármore e o azulejo ficam entre 59% e 86%, como os enfeites de luxo (64% a 100%) |
| Xadrez na diagonal | Fora | Na perspectiva da sala os losangos viram retângulos |
| Piso xadrez | Ganha rejunte | Para combinar com as cores novas dele |

**Conta:** moedas por nível = clientes para subir × lucro mediano por porção dos 10 pratos mais novos, mais a recompensa do nível. É
aproximada, e não depende de quantas vezes por dia se joga: 25 mil no nível 21, 50 mil no 30, 58 mil no 32 e 83 mil no 35. Não foi simulado com o robô.

**Efeito nos clientes:** trocar o mármore (22) pelo mosaico (28) em uma sala Gala completa traz +0,3%.

**Custo aceito:** o piso de maior nota deixa de ser o da Gala.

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
