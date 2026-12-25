# Decisões: Progressão

[Índice de decisões](../decisions.md). Mais recente no topo.

## 2026-12-25 — O ritmo de cada nível

**Problema** (pergunta do usuário): o total até o nível 52 não mostra se cada nível acelera ou desacelera. Simulando um a um, apareceram dois defeitos:

- **Um muro no começo.** Jogando sem parar, o nível 4 levava uns 20 minutos, e o 5, de 70 a 80. É onde a inauguração acabava e as missões quase não davam XP.
- **Níveis que encurtavam.** Do 30 ao 45, com cada melhoria de conforto somando 7 ou 8%, vários passavam mais rápido que os do 20 ao 30.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Inauguração | Vai até o 900º cliente, em seis degraus: 2,5×, 2×, 1,6×, 1,4×, 1,25× e 1,1× (acabava no 100º) | Passa a acabar perto do nível 8, com o terceiro garçom já trabalhando |
| XP das missões | As do nível 5 ao 12 pagam de 300 a 3.000 (eram de 100 a 800); uma do nível 2 paga 50 a menos | Eram de 2% a 10% do nível em que chegam, e agora são de 10% a 45%. O nível 2 passava mais rápido que o 1 |
| Conforto | 5% por melhoria, sempre | Com o mesmo ganho, só o preço cresce, e um nível novo não fica mais curto que o anterior |
| Curva de XP | Sem mudança | Baixá-la do 5 ao 8 faria quem já joga pular níveis sem receber as recompensas |

Minutos em cada um dos primeiros níveis, para quem varia por gosto e não para de jogar:

| Nível | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Antes | 12 | 6 | 9 | 21 | 72 | 147 | 162 | 192 |
| Agora | 12 | 9 | 9 | 21 | 30 | 81 | 108 | 177 |

Horas de relógio por nível, na média de cada faixa, para quem varia por gosto:

| Entra | Regras | 5–10 | 10–15 | 15–20 | 20–25 | 25–30 | 30–35 | 35–40 | 40–45 | 45–50 | 50–55 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| De hora em hora | Antes | 4,7 | 7,9 | 10,9 | 13,6 | 15,9 | 15,1 | 16,0 | 15,6 | 16,9 | 17,5 |
| | Agora | 4,1 | 6,7 | 9,5 | 11,3 | 11,7 | 12,2 | 13,4 | 12,7 | 13,5 | 15,1 |
| 2× por dia | Antes | 7,7 | 14,3 | 20,0 | 23,9 | 24,2 | 23,8 | 22,8 | 25,9 | 28,1 | 29,6 |
| | Agora | 7,5 | 11,8 | 18,8 | 21,3 | 21,6 | 22,3 | 21,0 | 20,8 | 24,2 | 28,6 |

O jogo desacelera aos poucos até o 20, anda quase parelho do 20 ao 45 (perto de um nível por dia para quem entra 2× por dia) e volta a desacelerar do 45 em diante. Garçom e sala novos ainda
encurtam um pouco o nível em que chegam: é o prêmio da compra. Quem calcula tudo e entra de hora em hora fica entre 9 e 10 horas por nível do 20 ao 50.

## 2026-12-25 — Pratos para render dão menos XP

**Problema** (levantado pelo usuário, que subiu dois níveis dormindo): ficar o dia todo no jogo rendia quase o mesmo que entrar de vez em quando. O salão
atende igual com ou sem o jogador, e uma porção de prato para render dava tanto XP quanto a de um rápido.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| XP dos para render | −25% por porção do nível 16 em diante (estrogonofe 21 → 16, baião 22 → 17, leitão 49 → 37); o bolo de chocolate, do 13, 18 → 16 | Entra aos poucos entre o 11 e o 16, para quem está começando não sentir |
| Moedas, tempo e porções | Sem mudança | Para render é para ganhar dinheiro fora; rápido e especial, para subir de nível |
| Curva de níveis | Sem mudança | Subir a curva descartado: atrasa todos quase igual, e estar presente continuaria sem valer mais |
| Limite de fogões ou de comida no balcão | Segue sem limite | Puniria quem entra pouco |
| Quem já tem comida pronta | Vale na hora, também para o que está no balcão | O XP é do catálogo e só conta na venda |

**Conta** (melhor XP possível só com as vendas; nível 19, 16 fogões no nível 2, 42 lugares; sem missões, boost, moedas nem erros), horas por
nível e quanto isso é do XP de quem fica o dia todo:

| Ritmo | Antes | Depois |
|---|---|---|
| O dia todo | 6,9 | 6,9 |
| 4× por dia | 7,3 (95%) | 8,3 (84%) |
| 2× por dia | 7,8 (89%) | 9,9 (70%) |
| 1× por dia | 12,0 (58%) | 15,8 (44%) |

**Custo aceito:** quem entra 1× por dia leva uns 30% a mais por nível.

**A observar:** do nível 25 em diante, os especiais sozinhos já enchem o salão de quem entra 4× por dia, que volta a ter uns 98% do XP do dia todo. O próximo passo
seria dar uns 50% mais XP aos rápidos desses níveis; ficou para depois de jogar com esta mudança.

## 2026-12-24 — Salas e garçons mais espaçados

Pedido do usuário: a lanchonete crescia rápido demais, porque o jogo foi pensado até o nível 30. **Substitui** os preços e níveis de
[As duas últimas ampliações ficam mais baratas](economia.md#2026-12-23--as-duas-últimas-ampliações-ficam-mais-baratas) e o limite de um garçom a cada 3 níveis.

**Problema:** a sala ficava pronta com 29% a 40% do caminho até o nível 52 andado, e dali em diante sobravam de 12 a 14 milhões de moedas.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| 14×14 | Nível 9 → 10, 40 → 50 mil | Até o nível 10 o ritmo já estava bom e quase não muda |
| 16×16 | 12 → 15, 120 → 250 mil | |
| 18×18 | 15 → 22, 300 → 900 mil | 1,2 milhão descartado: deixava só 3% de folga para quem gasta em enfeites; assim são 11% |
| 20×20 | 20 → 32, 800 mil → 4 milhões | Compra-se por volta do 36. Liberar no 36 ou no 40 descartado: abriria 7 a 10 dias sem nenhum marco |
| Garçons, do 2º ao 8º | Níveis 3, 6, 9, 12, 15, 18 e 21 → 3, 7, 12, 17, 25, 30 e 39 | A sala vem sempre antes de quem a enche. O preço não muda |
| Quem já tem | Fica com a sala e os garçons | Ampliação liberada e ainda não comprada volta a pedir nível |
| Lucro dos pratos | Sem mudança | As compras maiores já absorvem a sobra |
| Peças de luxo (níveis 21 a 30) | Sem mudança de preço nem de nota | Com menos garçons nesses níveis, um enfeite passa a valer de 2 a 7 clientes por hora (antes, 4 a 13), e piso, parede ou porta, de 1 a 5 (antes, 2 a 7) |
| Missões | "Equipe afinada" (3º garçom) abre sozinha no nível 7, e "Salão cheio" sai das lições e vem depois dela. "Casarão" vem depois da nova "Chegue ao nível 35", e paga 150 mil em vez de 60 mil | O caminho não pode parar numa compra que o nível não permite. Os desafios agora começam sem esperar o 3º garçom |

**Simulado** (jogador com erros comuns, já com o [conforto da casa](salao.md#2026-12-24--o-aparador-sai-e-entra-o-conforto-da-casa); o modelo aproxima missões e
decoração e ignora temperos, poções e vizinhos), dias até o nível 52:

| Ritmo | Antes | Depois |
|---|---|---|
| De hora em hora | 29 | 33 |
| 2× por dia | 38,5 | 40 |
| 1× por dia | 78 | 78 |
| Só no fim de semana | 126,5 | 133 |

Ninguém ficou sem dinheiro para cozinhar, nem queimando pratos ou comprando por impulso. As moedas voltam a sobrar perto do nível 46: é a hora do
segundo andar (GDD §13). A observar com gente jogando: do nível 17 ao 22, o trecho mais longo sem marco no começo.

## 2026-12-24 — O terceiro prato não trava, e a primeira hora tem o que fazer

**Problema** (relatado pelo usuário): faltava balcão na terceira receita. O nível 2 libera três pratos, mas o jogador só tinha 2 balcões, com café
e pão de queijo, e o terceiro só vinha no 4. A simulação mostrou outro furo: quem provava os pratos na ordem do cardápio
ficava com os dois fogões presos do minuto 12 ao 52, em pratos de 40 min a 1 h. O guia mandava fazer brigadeiro com o misto quente ainda no fogo, e a comida acabava no nível em que isso já derruba a nota.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Terceiro balcão | Nível 4 → 2, e a missão vira a primeira do 2. Substitui o "balcão 2 → 4" de [Progressão roteirizada](economia.md#2026-12-22--progressão-roteirizada-receitas-com-estilo-e-economia-revista) | Chega junto com o prato que precisa dele. Começar com 3 descartado: o jogador não aprenderia que balcão se compra. No 3 descartado: o prato do 2 ainda travava 13 min |
| Terceiro fogão | Nível 5 → 4 | O 4 perdeu o balcão, e ali os pratos já passam de 1 h |
| Tempos | Pão na chapa 40 → 15 min; brigadeiro 1 h → 20 min | Até o nível 3, só o misto quente é demorado: um fogão espera, o outro gira. O misto fica em 1 h, porque ensina a sair e voltar |
| Inauguração | Mais um degrau: 1,5× do 41º ao 100º cliente | O salão é o que limita o começo. Só vale uma vez, então não muda o resto do jogo |
| Prato pronto sem balcão | O guia manda comprar mais um, até haver 2 a mais que os fogões | Antes dizia só "espera um balcão livre", com o jogador cheio de moedas |
| Papel de bolinhas | Nível 4 → 2 | Acompanha o balcão, da mesma coleção, como já era no 4: separados, contariam como duas novidades, e a média dos níveis 2 a 6 passaria de 4,8. A parede listrada do 2 tem o mesmo preço e a mesma nota |

**Conta** (2 h seguidas com as regras reais e três jeitos de jogar: seguir só o guia, provar os pratos na ordem do cardápio, provar os mais rápidos primeiro):

| | Antes | Depois |
|---|---|---|
| Nível 3 / 4 / 5 | 28 / 57 / 107 a 118 min | 16 / 36 / 71 min |
| Prato pronto sem balcão | até 23 min | 0 |
| Clientes sem comida, só seguindo o guia | 11 | 0 |
| Maior espera com os fogões ocupados | 24 a 30 min | 17 a 22 min |

**Custo aceito:** os níveis 3 a 5 chegam mais cedo a quem fica jogando. Com visitas curtas, o 5 continua por volta de 7 h depois de começar.

## 2026-12-23 — Os parabéns mostram cada item

**Pedido do usuário:** ver os itens novos, não "Coleção Retrô: 2 peças". Substitui, na tela, o agrupamento por coleção e o "+N" de
[Desbloqueios espalhados](#2026-12-22--desbloqueios-espalhados-até-o-nível-30-e-parabéns-ao-subir).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Peças da mesma coleção | Uma a uma, com figura e nome, lado a lado; nos parabéns e na janela de níveis | O jogador quer ver o que ganhou |
| "+N" | Sai: a lista aparece inteira, 3 por linha | Sem o agrupamento, ele esconderia justamente as peças. Custo aceito: vários níveis de uma vez pedem rolagem |
| Conta de novidades por nível | Não muda: o conjunto ainda vale uma | É regra de ritmo, não de tela |

## 2026-12-23 — O começo sem espera vazia, e o som de sucesso

**Problema:** dos primeiros jogadores em produção, três pararam na primeira visita, de 3 a 16 min depois de começar, com 0, 3 e 6 clientes
servidos. Todos começaram a cozinhar em menos de 1 min: entenderam o jogo, mas não viam nada acontecer. Jogando a versão com o tutorial,
ainda sobravam quatro furos.

| Furo | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Comprar cadeiras esvazia a sala, e o primeiro cliente pagava sem ninguém ver | A Loja só aparece depois que ele come na tela | Descartado: manter as pessoas na cena durante a edição, porque elas ficariam em cima dos móveis que mudam de lugar |
| Cadeira longe da mesa concluía "Mais lugares" | As quatro missões de cadeira pedem **lugares** (6, 8, 12 e 18: os mesmos números de antes, com os 4 do começo) | Quem errava recebia parabéns e não ganhava clientes |
| Com um fogão vazio, o guia só dizia quanto faltava para o pão de queijo | Com menos de 15 min de comida no balcão, sugere um prato rápido | Sugerir sempre encalharia café |
| A primeira lição do nível 2 era fechar a lanchonete | "Antes de sair" vai para depois do misto quente | Um prato de 1 h no fogo é a hora natural de sair |
| Com a Loja à espera do primeiro cliente, ele chegava a demorar mais de 1 min | Ele espera na porta até haver comida | Antes ele vinha e desistia enquanto o café ainda estava no fogo |
| No 20º cliente, o movimento caía de 3× para 1× de uma vez | Inauguração em degraus: 3× até 20, 2× até 40 | Leva até perto do nível 3, quando chegam o segundo garçom e mais lugares |

**Som:** uma fanfarra ao resgatar uma missão ou desafio e ao subir de nível, sintetizada no tom da música. O botão de música virou "Som", com
uma chave para cada coisa. A cada cliente que paga, um "cha-ching" gravado
(`public/sounds/`, gerado no Codex e escolhido pelo usuário). Descartado: tilintar de moeda sintetizado, que não parecia dinheiro.

**Sem pular:** o "Já sei jogar: mostrar tudo" saiu do cartão da missão (pedido do usuário). São uns 10 min: melhor todo mundo passar por eles
do que um iniciante tocar ali sem querer.

**Conta** (mesma simulação, sem comprar garçom nem mesas): nível 2 em 11 min, como antes; nível 3 em 30 (antes, 39).

## 2026-12-23 — O começo vira tutorial

**Problema:** no nível 1, a missão do pão de queijo pedia um segundo prato, e o segundo balcão só liberava no nível 4: a comida
ficava uns 50 min pronta sem lugar, e o jogador jogava o café fora. O nível 2 levava uns 30 min. E o pão na chapa, que não faz
parte do aprendizado, aparecia no cardápio desde o início.

| Tema | Decisão | Motivo |
|---|---|---|
| Balcões | Começa com 2. A missão do nível 4 passa a ser o terceiro | O segundo prato nunca trava. Quem estava abaixo do nível 4 ganha um no baú |
| Nível 1 | Só café e pão de queijo; o pão na chapa vai para o 2 | O usuário pediu "só o necessário, para não dar brecha para erro" |
| Tela | Três etapas: café, inauguração (cadeiras e segundo prato) e livre no nível 2 | As escolhas abrem aos poucos |
| Quem esconde | Só a tela; o servidor aceita o que o nível permite | Nenhuma regra nova, nenhum estado a guardar |
| Nível 2 | As missões do nível 1 e o café todo vendido somam o XP dele | Uma pequena espera, para não aparecer tudo de uma vez |
| Inauguração | Os 20 primeiros clientes chegam 3× mais rápido | O começo não fica arrastado |
| Fechar ao sair | "Antes de sair", no nível 2 | Era ensinado só depois de todas as lições |
| Erro no começo | Até o nível 2, balcão vazio não derruba a nota, e um aviso explica | Aprender sem punição |

**Conta** (primeira sessão simulada, agindo de 1 a 5 min): nível 2 em 10 a 16 min (antes, 26 a 31), nível 3 em 38 e nível 4 em 71 a
73, sem nenhum prato travado.

**Também mudou:** "Ambiente agradável" pede 1 enfeite, não 2. No nível 2 só existe o vaso, o jogador já começa com um, e o terceiro
igual não conta. No nível 1, os móveis do começo não se vendem.

**Alternativa descartada:** ensinar a encher o balcão para a noite inteira já no começo. Dá para fazer desde o nível 1, e a missão
"Boa noite, lanchonete", no 5, ensina: melhor o jogador descobrir.

**Exceção aceita:** o nível 2 traz 3 pratos, e a média de novidades dos níveis 2 a 6 sobe para 4,8 (o teste aceitava 4,6).

## 2026-12-23 — Mais XP por nível, para a decoração não acelerar o jogo

**Decisão:** a parte da curva que começa no nível 5 vai de `80` para `100 × (N − 4)³`
(na escala antiga, os `8 × (N − 4)³` da [progressão roteirizada](economia.md#2026-12-22--progressão-roteirizada-receitas-com-estilo-e-economia-revista)). É o que compensa o XP dos
[clientes encantados](decoracao.md#2026-12-23--decoração-sem-teto-e-o-cliente-encantado). Quem já joga mantém o nível e o mesmo ponto da barra.

**Custo aceito:** quem nunca decora leva de 7% a 32% mais dias até o nível 42.

**Depois, no mesmo dia:** os encantados saíram, e a curva ficou. Agora ela compensa o XP que
[a decoração soma a cada venda](decoracao.md#2026-12-23--a-decoração-vale-dos-dois-lados).

## 2026-12-23 — Bônus de nível que acompanha o jogo

**Problema** (levantado pelo usuário, que perguntou se o ritmo está bom): `50 × N` moedas valiam 13% do que se ganha para chegar ao nível
10, mas só 2,5% no 35.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Moedas | `50 × N` até o nível 10 e `5 × N²` depois. Substitui o `50 × N` de [Os níveis não acabam](#2026-12-23--os-níveis-não-acabam) | As duas contas se encontram no 10, e o bônus fica entre 7% e 15% do ganho do nível até o 43 |
| Diamantes | 3 a cada 5 níveis, 1 nos outros | Dá gosto de marco e paga um boost de XP pequeno |
| Quem já passou dos níveis | Não recebe a diferença | O bônus é pago na hora em que se sobe |

**Custo aceito:** até o nível 42 entram cerca de 84 mil moedas e 16 Diamantes a mais.

## 2026-12-23 — Os níveis não acabam

**Problema** (levantado pelo usuário): o nível parava no 30 e o jogo tratava isso como fim, mas 30 é só até onde o conteúdo
foi feito.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Nível | Sem máximo: `MAX_LEVEL` saiu do código, e a curva de XP segue a mesma fórmula | Pedido do usuário: o jogo cresce sempre, com conteúdo novo a cada versão. Descartado: parar a barra cheia no 31 até o próximo lançamento |
| Nível sem novidade | Dá só a recompensa (`50 × N` moedas e 1 Diamante) | O conteúdo de cada nível vem depois |
| Onde pôr conteúdo novo | Espalhado, inclusive depois do último nível com prato | Lembrete do usuário: não se prender ao nível mais alto de hoje. Peça à frente é motivo para seguir |
| Boost de XP | À venda em qualquer nível a partir do seu. Substitui o "ao 29" de [XP em dobro em dois tamanhos](#2026-12-22--xp-em-dobro-em-dois-tamanhos-desde-o-nível-3) | Só parava porque não havia próximo nível |
| Claude, o vizinho que joga sozinho | Dá valor ao XP em todos os níveis | Antes o ignorava no 30 |
| Aposentar item do catálogo | Campo de "descontinuado", quando for preciso | Subir o `unlockLevel` acima do máximo não esconde mais nada |

**Custo aceito:** quem já passou do nível de um prato novo o recebe assim que ele é lançado; muito à frente, recebe vários de
uma vez. Do 30 em diante cada nível demora mais que o anterior, porque o salão não cresce e, até haver pratos novos, a porção
para em 3 XP.

## 2026-12-22 — XP em dobro em dois tamanhos, desde o nível 3

**Problema** (levantado pelo usuário): o XP em dobro só liberava no nível 11, e por causa do limite de novidades, não do
balanceamento. Substitui as linhas "Medida", "Quando" e "Preço" de
[XP em dobro por Diamantes](#2026-12-22--xp-em-dobro-por-diamantes-contado-em-porções).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Pacotes | Pequeno: `15 × nível` porções por 3 Diamantes. Grande: `30 × nível` por 5 | Quem tem poucos Diamantes também aproveita |
| Pequeno | Do nível 3 ao 29 | No 1 e no 2 o jogador ainda aprende o básico, e os níveis passam em horas |
| Grande | Do nível 8 ao 29 (era 11) | Vale 38% do nível 8, mas 50% do 7 e mais de 100% até o 5, que pede só 144 XP |
| Limite | Segue um por dia, de qualquer tamanho | Um de cada por dia somaria `45 × nível` |

**Simulação** (mesmo robô, com as regras novas de decoração; compra o maior pacote que pode, todo dia), em dias:

| Ritmo | Nível 11: sem → com | Nível 30: sem | Só o grande, do 11 | Os dois pacotes |
|---|---|---|---|---|
| 1× por dia | 9 → 8 | 60 | 46 (−23%) | 44 (−27%) |
| 2× por dia | 5 → 4,5 | 23 | 21 (−11%) | 20 (−14%) |
| A cada 3 h | 2,4 → 2,2 | 16 | 14 (−9%) | 14 (−9%) |
| A cada 1 h | 1,7 → 1,5 | 11 | 10 (−8%) | 10 (−8%) |
| Jogando à noite | 2,4 → 2,2 | 14 | 12 (−8%) | 12 (−9%) |

**Custo aceito:** o jogador chega ao nível 11 com 7 a 25 Diamantes a menos (tinha cerca de 45).

## 2026-12-22 — Novidades por nível: média no lugar de limite

**Problema** (levantado pelo usuário): o limite rígido de 4 novidades por nível decidia onde as coisas entravam, em vez de o
jogo decidir.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Regra | Média de até 4,5 em 5 níveis seguidos (`level-unlocks.test.ts`). Substitui "no máximo 4 novidades por nível" de [Desbloqueios espalhados](#2026-12-22--desbloqueios-espalhados-até-o-nível-30-e-parabéns-ao-subir) | Um nível pode ter 5 ou 6. A média do jogo inteiro foi descartada: deixaria um nível com 15 passar |
| Hoje | Média de 3,6 no jogo; os níveis 3, 6 e 9 têm 5 | Só o 3 passou de 4 por causa do XP em dobro; os outros dois, pelas mudanças abaixo |
| Pratos | Segue de 1 a 2 por nível | Sempre há algo novo para cozinhar |

**O que mudou de lugar** (o usuário pediu para seguir o que faz sentido para o jogo):

| Novidade | Nível | Motivo |
|---|---|---|
| Estante de livros | 8 → 6 | Chega com a primeira ampliação, que abria espaço sem nenhuma peça nova para pôr nele |
| Fogão industrial | 10 → 9 | O mesmo, com a segunda ampliação |
| Evoluir fogões ao nível 2 | 13 → 11 | Uma mecânica nova quando os pratos caem de 2 para 1 por nível, e entre as ampliações do 9 e do 12. Substitui o 13 de [Fogões evoluem em 3 níveis](economia.md#2026-12-22--fogões-evoluem-em-3-níveis) |
| Porta de vitral | 17 → 16 | Eram duas portas no 17, e só uma pode estar em uso |
| Porta de teca com latão | 27 → 24 | O mesmo no 27; o 24 só tinha 2 novidades |

Nada foi para um nível mais alto: ninguém perde o que já podia comprar. As linhas de estilo e os pratos ficaram como estavam.

**Simulação** (mesmo robô, 24 sementes): o nível 30 chega entre 1% antes e 3% depois. Dentro da variação do robô.

## 2026-12-22 — XP em dobro por Diamantes, contado em porções

**Problema** (levantado pelo usuário): um item que acelerasse o XP daria um uso aos Diamantes, que sobram (a loja só
tem 40 em compras), mas podia quebrar o ritmo dos níveis.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Medida | Dobro de XP nas próximas `30 × nível` porções vendidas | 2× ou 3× por um dia inteiro (ideia original) descartado: corta de 23 a 53% do caminho até o nível 30, ajuda mais quem entra toda hora, e a ausência ou o balcão vazio o desperdiçam |
| Limite | Um por dia, que vira às 4 h; comprar antes de acabar soma | Sem limite, os Diamantes guardados virariam vários níveis de uma vez |
| Preço | 5 Diamantes | Por 4, quem entra 1× por dia aceleraria 28%; nos outros ritmos nada muda e sobram ~10 Diamantes a mais. 5 é o que paga uma meta com prazo |
| Quando | Do nível 11 ao 29 | O 10 já tem 4 novidades, o limite por nível. No 30 o XP não serve para nada |
| O que dobra | Só as vendas do salão | Missões são prêmio fixo; o XP de vizinhos tem limite próprio |
| Quando não cobre tudo | Primeiro os pratos que dão mais XP | Dividir em proporção seria mais difícil de explicar e puniria quem vende pratos variados |
| Onde | Seção própria na Loja; selo "2× XP" na barra e porções que faltam no card dela | Um botão no card de XP, que abre só de passar o mouse, levaria a compras sem querer |
| Cartão e desafios | Seguem sem dar XP | **Custo aceito**: os Diamantes deles agora viram XP, até o limite diário |

**Simulação** (robô com moedas, compras e estoque, 24 sementes, 7 fogões; compra o boost sempre que pode, depois de separar
40 Diamantes para os móveis), em dias até o nível 30:

| Ritmo | Sem | Com | Usos | 2× por 24 h, 10 Diamantes | 3× por 24 h, 10 Diamantes |
|---|---|---|---|---|---|
| 1× por dia | 60 | 46 (−23%) | 26 | −23% | −36% |
| 2× por dia | 23 | 21 (−11%) | 14 | −24% | −39% |
| A cada 3 h | 16 | 14 (−10%) | 12 | −38% | −49% |
| A cada 1 h | 11 | 10 (−8%) | 10 | −39% | −53% |
| Jogando à noite | 14 | 12 (−8%) | 11 | −37% | −44% |

**Custo aceito:** quem sobe mais rápido junta menos moedas até o nível 30 (1× por dia, 335 → 184 mil; nos outros ritmos,
~20 a 30% menos). As ampliações continuam cabendo, mas as peças de luxo ficam para depois do 30. Com 3× por um dia, quem
entra a cada 3 h ou menos chegava lá sem a última ampliação.

**Como:** números em `catalog/content/xp-boost.ts`, regra em `progression/domain/xp-boost.ts`, tabela
`progression.xp_boosts`; o `play` cobra com o motivo `xp_boost` e aplica no `syncWorld`. O vizinho Claude não compra.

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
