# Decisões: Economia e balanceamento

[Índice de decisões](../decisions.md). Mais recente no topo.

## 2026-12-27 — Um dia de folga na raspadinha

**Decisão do usuário:** a raspadinha existe para ninguém esquecer do jogo, mas o jogo é de paciência: "podem descansar, mas não se esqueçam". Substitui "O que se perde" de
[Pular um dia recomeça a raspadinha](#2026-12-24--pular-um-dia-recomeça-a-raspadinha).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Faltar um dia | Não muda nada: o cartão espera (`LOYALTY_DAYS_OFF`) | O castigo batia de frente com pratos longos, de 1 a 2 dias, que estão nos planos |
| Faltar dois seguidos | O cartão em andamento volta ao dia 1, sem cair de valor | Continua havendo motivo para voltar logo. Nunca recomeçar descartado: o cartão deixaria de lembrar alguém |
| Folgas | Sem limite, uma de cada vez | Contar folgas pediria mais uma regra na tela. Quem entra dia sim, dia não completa o cartão em 13 dias, em vez de 7 |

## 2026-12-24 — Apressar de hora em hora

**Problema** (levantado pelo usuário): o custo de apressar arredonda para cima, e o último Diamante quase sempre pagava só alguns minutos.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Quanto gastar | Dois botões: "−1 h", por 1 Diamante, e "Pronto agora", pelo preço de antes | Com 3 h 20, dá para gastar 3 e esperar 20 min. Um controle de quantidade (− 3 +) descartado: pede conta e um toque a mais para gastar só 1 |
| Última hora | Só "Pronto agora" | Os dois custariam 1 e fariam o mesmo |
| Prato pronto | Dura o mesmo de sempre | Igual ao "Pronto agora": o Diamante compra tempo de fogão, não validade |

## 2026-12-24 — A última ampliação pede também 30 Diamantes

**Problema** (levantado pelo usuário): o Diamante deve ser escasso, e sobra porque quase não há em que gastar. A preocupação era surpreender quem não guardou.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Preço da 20×20 | 4 milhões → 4 milhões **e** 30 Diamantes | Trocar as moedas por Diamantes descartado: tiraria do jogo o maior gasto em moedas |
| Outras salas | Só moedas | A 18×18 libera no nível da porta de gala (20 Diamantes), e as duas disputariam o mesmo saldo |
| Aviso | A loja mostra o preço da próxima sala desde a compra da anterior, com o nível que falta | São uns 10 níveis para guardar. Saber antes deixa de ser vantagem |
| Falta de saldo | O botão diz quanto falta de cada um | "Saldo insuficiente" não contaria qual dos dois |
| Vizinho Claude | Guarda os 30 a partir da 18×18 | Senão gastaria tudo apressando pratos e nunca ampliaria |

**Simulado** (12 jogos por caso, com faltas e erros comuns; o boost é aproximado e gasta todo Diamante que não está sendo guardado), dias de espera **a mais** por causa dos
Diamantes, na mediana:

| Ritmo | Guarda desde a 18×18 | Só no nível 32 | Só quando já tem as moedas |
|---|---|---|---|
| De hora em hora | 0 | 0 | 1 |
| 2× por dia | 0 | 0 | 3,5 |
| 1× por dia | 0 | 1 | 13 |
| Fim de semana | 0 | 7 | 24,5 |

**Custo aceito:** quem joga pouco e só repara no preço no fim espera bastante. Por isso o preço aparece cedo.

## 2026-12-24 — A raspadinha dá sempre 9 Diamantes

**Problema** (levantado pelo usuário): o Diamante deve ser escasso, e o cartão dava de 9 a 13, crescendo. **Substitui** o crescimento dos Diamantes nas
três decisões sobre o cartão, abaixo; o das moedas continua.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Diamantes por cartão | Sempre 9: 0, 0, 1, 0, 1, 2 e 5 | O preço das coisas em Diamantes é fixo, então dar cada vez mais os desvaloriza. Quando as missões acabam, a raspadinha é a maior fonte: 13 de uns 19 por semana, sem contar os níveis; agora, 9 de uns 15 |
| Moedas | Seguem crescendo até o 5º cartão | É o que faz valer a pena não parar |

**A observar:** ainda sobram Diamantes. Em uma estimativa de 40 dias, 2 visitas por dia, entram uns 220, e o que se compra uma vez só custa 48.

## 2026-12-24 — Pular um dia recomeça a raspadinha

**Pedido do usuário:** a raspadinha existe para fazer entrar todos os dias. Substitui "Faltar um dia" de
[Cartão fidelidade](#2026-12-22--cartão-fidelidade-o-bônus-diário-melhora-a-cada-cartão-e-estabiliza) e o cartão que espera, de
[A raspadinha do dia](#2026-12-24--a-raspadinha-do-dia-no-lugar-do-cartão-fidelidade).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| O que se perde | O cartão em andamento volta ao dia 1 | O prêmio grande passa a pedir 7 dias seguidos |
| O que fica | O que já foi pago e o valor do cartão: quem estava no 4º recomeça o 4º | Voltar ao 1º descartado: um dia ruim custaria mais de um mês, e quem perde tudo costuma desistir em vez de voltar |
| Diamantes | 1 passa do 7º para o 3º dia: 0, 0, 1, 0, 1, 2 e 5 a 9. O total não muda. Substitui "Diamantes" da decisão abaixo | Quem recomeça tem um prêmio por perto, e o 7º segue pagando um boost grande de XP |
| Aviso | Uma linha no cartão diz a regra; depois de pular, a mesma linha conta que ele recomeçou | Perder sem saber por quê pareceria erro |

**Custo aceito:** quem pula um dia por semana não chega ao 7º dia, que tem mais da metade dos Diamantes. E quem já tinha pulado dias com a
regra antiga recomeça o cartão quando esta versão sair.

## 2026-12-24 — A raspadinha do dia no lugar do cartão fidelidade

**Pedido do usuário**, que achou o cartão sem graça. Substitui "Forma" e os 1 Diamante por dia de
[Cartão fidelidade](#2026-12-22--cartão-fidelidade-o-bônus-diário-melhora-a-cada-cartão-e-estabiliza). O crescimento até o 5º
cartão, o dia que vira às 4 h e o cartão que espera quem falta continuam.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Moedas | Dias 1 a 6: de 0,75 a 1,25 da base, em vez de 6 iguais. O 7º segue em 4 | Com os valores à vista, seis dias iguais não davam motivo para voltar amanhã |
| Diamantes | Nenhum até o 4º dia, 1 no 5º, 2 no 6º e 6 a 10 no 7º | Ideia do usuário. O último dia sozinho já paga um boost grande de XP. Faltar não zera o cartão, então esperar não pune ninguém |
| Total por cartão | O mesmo: de 9 a 13 Diamantes e 10 vezes a base em moedas, fora o arredondamento | Muda quando se ganha, não quanto. Em uma conta aproximada, o 5º cartão vale de 3% a 6% do lucro do dia para quem entra 3 vezes, do nível 10 ao 42, e de 6% a 10% para quem entra uma |
| Sorte | Não há: o prêmio é fixo | O total por cartão continua previsível, e ninguém sai frustrado |
| Casa fechada | Mostra o símbolo do Diamante ou da moeda, sem o valor | Dá vontade de chegar ao fim e guarda a surpresa do quanto |
| Casa raspada | Mostra o que pagou naquele dia, guardado em `loyalty_cards.card_rewards` | O prêmio segue o nível do dia; refazer a conta depois mostraria outro número |
| Película | Prateada nos dias 1 a 6 e dourada no 7º; raspada, sobra um resto nas bordas. Arte do Codex; os restos são a própria película recortada em zigue-zague | O dourado avisa qual é o prêmio grande. Restos gerados pelo Codex descartados: finos demais para aparecer em uma casa de 80 px |
| Lugar | Botão no canto inferior esquerdo, no mesmo formato do botão de evento, fora do painel de Missões | Pedido do usuário. É um prêmio do dia, não uma missão |

**Custo aceito:** quem estava no meio de um cartão já recebeu 1 Diamante por dia e ainda pega os do fim: até 4 a mais, uma vez só.

**Como:** no código e no banco continua `loyalty` e `stamp`: chaves persistidas não mudam de nome. A película é
`progression/ui/scratch-foil.tsx`; quanto falta raspar, `scratch-area.ts`.

## 2026-12-24 — Shoyu, o tempero dos pratos japoneses

**Ideia do usuário:** um tempero (shoyu, teriyaki ou wasabi) que combine com a comida japonesa.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Qual | Shoyu | É o único dos três que vai bem nos quatro pratos. Teriyaki e wasabi ficam para quando houver mais pratos: três potes para quatro pratos seriam escolha demais para pouco efeito |
| Nível | 32 | Logo depois do yakisoba (31), em um nível que não trazia outro tempero. Não chegava pote novo desde a baunilha, no 27 |
| Números | +38 em 50 porções, por 1.140 (60% do que devolve) | Segue a escada dos salgados: 12, 20, 32, 38. Com +42, o yakisoba temperado daria 23% mais moedas a quem entra a cada 6 h |
| Combina com | Yakisoba, temaki, lámen e combinado do chef | Quatro, e não três como os outros: deixar um deles de fora pareceria erro |

**Efeito** em moedas por hora, com o melhor tempero em cada prato (mesma conta da decisão abaixo, que não limita o salão por pratos
no balcão): de 1% a 5% na maioria dos ritmos e até 9% a quem entra em até 1 h. Quem entra a cada 6 h com 10 fogões ganha de 14% a 19% do
nível 32 ao 45, por causa do yakisoba, e nada a mais no 52.

## 2026-12-24 — Comida japonesa, a fase gourmet e o 4º favorito

**Ideias do usuário:** incluir comida japonesa, se não espremesse as novidades de cada nível, e deixar os pratos cada vez mais caros e
gourmet, sem regra absoluta.

| Prato | Nível | Estilo | Fogo | Porções × preço | Custo | Lucro | XP por porção |
|---|---|---|---|---|---|---|---|
| Yakisoba | 31 | para render | 7 h | 220 × 124 | 8.180 | 19.100 | 31 |
| Temaki | 37 | rápido | 23 min | 66 × 138 | 2.730 | 6.378 | 38 |
| Lámen | 41 | especial | 5 h | 96 × 262 | 7.550 | 17.602 | 52 |
| Coxinha de pato | 51 | rápido | 27 min | 76 × 186 | 4.240 | 9.896 | 47 |
| Combinado do chef | 52 | especial | 5 h | 84 × 330 | 8.320 | 19.400 | 66 |

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Níveis | Espalhados do 31 ao 52 | Até o 24 as novidades já estão no limite de umas 4 por nível; do 31 em diante eram só 2, e o 37 e o 41 só tinham um prato. Um bloco temático descartado: some de uma vez |
| Gourmet | A partir do 51, sobretudo nos especiais | Os para render seguem comida de casa, que é farta e barata por porção. O que já existe do 43 ao 50 fica |
| Clássicos caprichados | A coxinha de pato abre a fase | O jogador reconhece o prato do começo e vê o quanto a casa cresceu |
| 4º favorito | Alguns clientes ganham um, do nível 30 em diante: Caíque, Patrícia, Téo, Bia e Aurora | Todo prato precisa de fã, e as 32 vagas do 20 em diante acabaram. Mais clientes descartado: cada um custa 3 imagens |
| Kenji | Não é fã de nenhum deles | Favorito vem da pessoa, não da origem |
| Yakisoba | 220 porções, 31 XP | Com 230 e 33, daria 30% mais XP a quem entra a cada 6 h |

**Efeito** (a mesma conta da decisão abaixo, no nível em que cada um libera): o yakisoba dá até 7% mais moedas e 22% mais XP a quem entra a
cada 6 h, justo o ritmo que menos ganhava do 30 ao 35; o temaki, 3,5% mais moedas a quem entra a cada 1 h; o lámen, até 12% a quem tem
muitos fogões e entra a cada 6 h; a coxinha de pato e o combinado, até 11,5% a quem entra em até 1 h.

## 2026-12-24 — Dez pratos: dois no meio e oito do nível 43 ao 50

**Problema:** o cardápio parava no 42, não havia bebida entre o milk-shake (10) e a limonada (31), e a Coleção Indiana não tinha prato que combinasse.

| Prato | Nível | Estilo | Fogo | Porções × preço | Custo | Lucro | XP por porção |
|---|---|---|---|---|---|---|---|
| Mate gelado | 19 | rápido, bebida | 12 min | 46 × 76 | 1.050 | 2.446 | 24 |
| Samosa | 24 | para render | 4 h | 140 × 102 | 4.280 | 10.000 | 26 |
| Nhoque da sorte | 43 | especial | 3 h | 74 × 264 | 5.860 | 13.676 | 54 |
| Rabanada | 44 | rápido, doce | 25 min | 70 × 166 | 3.490 | 8.130 | 45 |
| Galinhada | 45 | para render | 12 h | 340 × 142 | 14.480 | 33.800 | 51 |
| Cartola | 46 | especial, doce | 6 h | 96 × 292 | 8.410 | 19.622 | 57 |
| Dadinho de tapioca | 47 | rápido | 26 min | 74 × 174 | 3.860 | 9.016 | 42 |
| Pavê | 48 | para render, doce | 8 h | 240 × 154 | 11.090 | 25.870 | 51 |
| Pato no tucupi | 49 | especial | 4 h | 80 × 296 | 7.100 | 16.580 | 62 |
| Leitão à pururuca | 50 | para render | 16 h | 410 × 170 | 20.910 | 48.790 | 49 |

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Moedas ou XP | Mate, samosa, galinhada, rabanada e nhoque puxam para o XP; cartola, dadinho e leitão, para as moedas | A galinhada, na primeira versão (320 × 160, 47 XP), perdia para a paella em quase todo ritmo |
| Pato no tucupi | 80 porções | Com 84, quem entra a cada 3 h ganharia 34% mais moedas |
| Samosa | 140 porções, 26 XP | Com 150 e 28, daria 21% mais XP a quem entra a cada 3 h |
| Temperos | O cravo vai no mate | Combina com chá. A canela ficou de fora, para o mate não aceitar tudo |
| Favoritos | Lourdes, Kenji e Zuleide trocam o 3º favorito; os seis clientes novos já ficam com pratos novos | Todo prato precisa de fã |

**Conta** (salão cheio, 600 clientes/h, fogões no nível 3, melhor mistura de dois pratos; sem noite, missões nem limite de balcões: serve
para comparar, não para prever). Do nível 42 ao 50, por hora:

| Volta a cada | Moedas, 10 fogões | Moedas, 20 fogões | XP, 10 fogões | XP, 20 fogões |
|---|---|---|---|---|
| 15 min | +6% | +9% | +18% | +11% |
| 1 h | +18% | +11% | +16% | +14% |
| 3 h | +27% | +11% | +30% | +15% |
| 6 h | +28% | +24% | +30% | +12% |
| 12 h | +21% | +7% | +20% | +8% |
| 24 h | +21% | +21% | +20% | +20% |

Cada prato alto é o melhor em algum ritmo no nível em que libera. O mate nunca ganha em moedas, mas dá de 3% a 15% mais XP a quem volta
em até 1 h.

## 2026-12-23 — Gib assado, o prato meme do nível 13

**Pedido do usuário:** um prato meme, o "gib" dos jogos de tiro de arena, muito rápido de preparar, de preço razoável e, se não
poluísse o cardápio, antes do nível 15.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Nível | 13, que passa a ter 2 pratos | Entre a esfiha (12) e o quindim (15) não chegava nenhum rápido, e a média de novidades por nível continua no limite. O 14 já é o nível mais cheio da faixa. O 43, depois da paella, descartado: a piada demoraria demais a aparecer |
| Números | 5 min, 20 porções × 60, custo 360 (30% do bruto), lucro de 840, 17 XP por porção | Rende 152,7 moedas por minuto de fogão, entre a esfiha (149,4) e o quindim (154,5) |
| Papel | O rápido de XP | Com 3 fogões e volta a cada 15 min, dá 13% mais XP por hora que a esfiha e 17% menos moedas. De hora em hora, perde para ela nos dois |
| Nome e arte | "Gib" é gíria do gênero. O nome do jogo não aparece para o jogador, e o desenho é nosso, já assado e sem sangue | O jogo é original (regra 10 do CLAUDE.md), e a piada funciona sem citar ninguém |
| Favorito | Zuleide troca a feijoada por ele | Todo prato precisa de fã, e a feijoada continua com a Dalva |

## 2026-12-23 — Pratos de moedas, pratos de XP e temperos em escada

**Pedido do usuário:** rever o XP dos pratos e os temperos, sem números redondos, e com variação entre os pratos: "alguém que quer mais XP
pode escolher um prato a outro".

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| XP por porção | Escolhido prato a prato (`xpPerServing` em `recipes.ts`), perto de nível + 5 e maior nos especiais. Substitui o [degrau a cada 10 níveis](progressao.md#2026-12-22--pratos-mais-avançados-dão-mais-xp) | O degrau dobrava o XP do nível 10 para o 11 e parava por 10 níveis. Fórmula exata descartada: o prato mais novo seria sempre o melhor |
| Subida | Gradual dentro de cada estilo, julgada prato a prato | O usuário sentiu saltos na primeira versão: o estrogonofe dava 50% a mais que o melhor anterior. Limite fixo por prato, cobrado em teste, descartado (pedido do usuário): o jogo segue o que faz sentido para ele, e um prato pode se destacar de propósito |
| Preços | Vários pratos trocam XP por preço ou o contrário; o custo segue uns 30% do bruto | Em cada estilo, o melhor prato para moedas muitas vezes não é o melhor para XP |
| Bônus do tempero | 12, 14, 20, 24, 32 e 36 moedas (eram 10, 10, 20, 20, 30 e 30) | Cada pote novo rende mais que o anterior |
| Combinação | Metade a mais. Substitui o valor fixo de [Tempero vai no prato à mão](#2026-12-23--tempero-vai-no-prato-à-mão-e-combina-com-alguns) | O fixo dobrava o cheiro-verde e quase sumia na baunilha |
| Preço do pote | 360, 560, 600, 960, 960 e 1.440 | Mantém a regra: salgado custa 60% do que devolve; doce, metade |
| Na tela | A tooltip do prato no cardápio mostra o XP por porção, já com a decoração | O card só tinha o XP da fornada, que mistura XP com quantidade |

Os testes só guardam o que seria erro em qualquer balanceamento: nenhum prato é pior em tudo que outro, e o XP cresce ao longo dos níveis.
O efeito no ritmo está na [decisão da decoração](decoracao.md#2026-12-23--a-decoração-vale-dos-dois-lados), que entrou junto.

## 2026-12-23 — Moedas e XP valem 10 vezes mais

**Problema:** com 1 XP por venda e pratos de 2 ou 3 moedas, o menor ajuste possível já era de 33% a 100%. Não dava para dar um
bônus de 10%, subir o XP dos pratos aos poucos nem calibrar um tempero.

**Decisão:** tudo em moedas e XP fica 10× maior: preços, custos, recompensas, fórmulas por nível, saldos e extrato. Diamantes não
mudam. A inflação entrou **sozinha**, sem rebalancear nada: o catálogo inteiro foi comparado antes e depois, e tudo deu 10×.

| Alternativa descartada | Motivo |
|---|---|
| 5× no XP e 3× nas moedas | Um bônus de 10% numa venda de 5 XP ainda seria meio ponto; preços ficariam quebrados (cadeira a 75), e dois fatores são fáceis de trocar |
| Só somar frações por dentro | O jogador veria números que não batem com o saldo |

**Tela:** de 1 milhão em diante, a barra do topo abrevia ("1,25 mi"), sempre cortando para baixo. A loja e os avisos mostram o número inteiro.

**Publicação:** um servidor com o código antigo leria o XP novo na curva velha e daria níveis que não voltam (aconteceu no banco
local, com o vizinho Claude: do 9 ao 17). Por isso:

- As migrações pendentes passam a rodar em **uma transação só**, e a primeira trava `player_progress`: ninguém joga com metade dos valores.
- A coluna de XP muda de nome para `total_xp`: até o código novo assumir, o antigo falha em vez de estragar o progresso.
- Voltar a versão anterior na Vercel **não funciona** depois disso: ela procura a coluna antiga. Publique com ninguém jogando.

## 2026-12-23 — Bolo de chocolate rende mais

**Problema:** o usuário pediu uma revisão do ritmo com os pratos de 2 XP ou mais. Ele está bom, menos do nível 11 ao 15 para quem
entra 1× por dia: a feijoada (10) seguia quase imbatível, e os 2 XP só faziam diferença no estrogonofe (16). Nas outras faixas,
o prato que faz essa diferença chega no 22, no 32 e no 42.

**Decisão:** bolo de chocolate (13) de 160 para 180 porções, e custo de 336 para 378 (30% do bruto). Preço, tempo e prazo ficam
iguais. A fornada passa de 320 para 360 XP e de 784 para 882 de lucro. A feijoada dá 260 XP e 1.294.

**Conta** (melhor mistura de pratos, com 1 XP valendo 8 moedas e até 10 fogões; sem missões, boost nem falta de moedas, então
serve para comparar, não para prever), antes → depois:

| Ritmo | Dias do nível 13 ao 16 | Dias até o nível 30 |
|---|---|---|
| 1× por dia | 2,08 → 1,60 | 19,8 → 19,3 |
| 2× por dia | 1,03 → 0,80 | 9,9 → 9,7 |
| A cada 3 h | 0,69 → 0,60 | 8,0 → 7,9 |
| 2 h por noite | 0,70 → 0,64 | 8,5 → 8,4 |
| A cada 1 h ou menos | igual | igual |

**Custo aceito:** quem entra 1× por dia e troca a feijoada pelo bolo junta menos moedas nesses três níveis (39 → 22 mil), logo
antes da ampliação de 30 mil do 15. É uma escolha: a feijoada segue a melhor em moedas.

| Alternativa descartada | Motivo |
|---|---|
| 200 porções | Os níveis 13 a 15 passariam 30% mais rápido para quem entra 1× por dia |
| Mudar o XP por faixa | O ritmo está bom: cada faixa nova encurta os níveis por pouco tempo, e a queda diminui a cada faixa |

**Para a próxima leva:** sem pratos de 6 XP, o nível 60 demora 20% mais do que com eles. Vale pôr um rápido no 51 e um para
render no 52, como nas outras faixas.

## 2026-12-23 — Sete pratos do nível 36 ao 42

**Problema:** do 36 em diante só chegava decoração, e o 37 e o 41 não traziam nada, justo quando cada nível leva de 15 a 22 h de salão cheio.

| Prato | Nível | Estilo | Fogo | Porções × preço | Custo | Lucro |
|---|---|---|---|---|---|---|
| Acarajé | 36 | rápido | 22 min | 64 × 13 | 250 | 582 |
| Barreado | 37 | para render | 16 h | 360 × 13 | 1.404 | 3.276 |
| Filé ao molho madeira | 38 | especial | 3 h | 72 × 25 | 540 | 1.260 |
| Arroz-doce | 39 | para render, doce | 7 h | 210 × 14 | 882 | 2.058 |
| Floresta negra | 40 | especial, doce | 12 h | 150 × 28 | 1.260 | 2.940 |
| Frapê de café | 41 | rápido, bebida | 24 min | 68 × 15 | 306 | 714 |
| Paella | 42 | para render | 15 h | 380 × 14 | 1.596 | 3.724 |

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Paella | 380 porções | Com 400, quem entra a cada 12 h ganharia 37% mais |
| Temperos | Canela e baunilha vão no frapê | É bebida doce, como o milk-shake |
| Favoritos | Alex, Waldir, Rubens, Teresa, Bianca, Min-ji e Aurora trocam o 3º favorito pelos pratos novos | Todo prato precisa de fã. O marceneiro ficou com o molho madeira |

**Conta** (a mesma dos pratos do 31 ao 35). Moedas por hora, nível 35 → 42:

| Volta a cada | 10 fogões | 20 fogões |
|---|---|---|
| 15 min | +13% | +8% |
| 1 h | +11% | +9% |
| 3 h | +5% | +17% |
| 6 h | +18% | +15% |
| 12 h | +30% | +24% |
| 24 h | +30% | +30% |

Os rápidos e os especiais curtos dividem o melhor lugar de quem volta sempre; a paella vence para quem volta 1 ou 2 vezes por dia.

## 2026-12-23 — As duas últimas ampliações ficam mais baratas

**Pergunta do usuário:** o preço das ampliações está justo? As três primeiras, sim. A 4ª custava 3,3 vezes a 3ª, enquanto o
ganho do jogador crescia só de 7 a 66% entre os níveis em que elas liberam. Substitui os preços da 4ª e da 5ª em
[Progressão roteirizada, receitas com estilo e economia revista](#2026-12-22--progressão-roteirizada-receitas-com-estilo-e-economia-revista).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| 18×18 (nível 15) | 40 → 30 mil | Quem entra 1× por dia só a comprava perto do nível 24, uns 12 dias depois de liberar |
| 20×20 (nível 20) | 100 → 80 mil | Mantém o degrau parecido com os outros (de 2,5 a 4 vezes a anterior). Deixar em 100 mil descartado: o salto de 3,3 vezes só mudaria de lugar |
| 12×12, 14×14 e 16×16 | Sem mudança | Custam de 0,3 a 2,2 dias de ganho, e são as que mais aceleram o jogo |
| Dar todas de graça | Descartado | Sobrariam de 180 a 215 mil moedas no nível 30, que chegaria até 9% mais cedo |

**Custo em dias de ganho**, pelo que o jogador ganha no dia em que a ampliação libera, antes → depois:

| Ampliação | A cada 3 h | 2× por dia | 1× por dia |
|---|---|---|---|
| 18×18 | 1,7 → 1,3 | 3,8 → 2,8 | 4,4 → 3,3 |
| 20×20 | 2,1 → 1,7 | 3,6 → 2,8 | 5,7 → 4,6 |

**Simulação** (robô que erra como gente, 12 sementes por ritmo, 10 fogões, com temperos e poções, sem vizinhos), antes → depois:

| Ritmo | Dias até o nível 30 | Dia em que compra a 18×18 | Saldo no nível 30 |
|---|---|---|---|
| 1× por dia | 26,8 → 27,7 | 21,3 → 16,3 | 66 → 91 mil |
| 2× por dia | 17,8 → 18,0 | 11,8 → 10,1 | 83 → 118 mil |
| A cada 3 h | 10,8 → 10,7 | 7,3 → 6,4 | 117 → 143 mil |
| A cada 1 h | 8,5 → 8,5 | 6,4 → 5,3 | 101 → 132 mil |
| 2 h por noite | 14,8 → 14,9 | 8,8 → 8,8 | 55 → 74 mil |

**Custo aceito:** sobram de 18 a 35 mil moedas a mais no nível 30; as peças de luxo absorvem. As duas continuam sem se pagar em
moedas: parar no 16×16 dá quase o mesmo ganho por dia. Elas vendem espaço e decoração. Quem já comprou não recebe a diferença.

## 2026-12-23 — Temperos doces vão em algumas bebidas

**Pedido do usuário:** canela no milk-shake sim, na limonada não, e assim por diante, conforme fizer sentido. Substitui a regra
"bebida não leva tempero" do GDD §4.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Quais | Canela: café coado, milk-shake, chocolate quente. Cravo: suco de laranja, chocolate quente. Baunilha: milk-shake, chocolate quente | Uma lista por tempero (`drinks`). Valer para toda bebida descartado: canela na limonada não faz sentido |
| Limonada suíça | Não leva nenhum | Nenhum dos três combina com limão gelado |
| Café | Só canela | Com baunilha (+3) o preço dele dobraria: 2.400 moedas/h por fogão para quem refaz a cada minuto, contra 1.713 do petit gâteau |
| Bônus | O normal do tempero, sem o +1 | A combinação continua sendo o motivo de guardar o pote para certos doces |
| Salgados | Não vão em bebida | Pedido só para os doces |
| Preço dos potes | Sem mudança | Ver abaixo |

**Conta por fogão** (lucro por hora já sem o custo do prato e do pote, sem limite do salão; não é a simulação completa). Com o
melhor tempero do nível, antes → depois:

| Bebida | Nível | Volta a cada | Moedas/h |
|---|---|---|---|
| Café coado | 12 | 1 min | 1.500 → 1.800 |
| Milk-shake | 12 | 15 min | 548 → 604 (esfiha: 722) |
| Suco de laranja | 21 | 1 min | 920 → 1.320 (churros: 1.496) |
| Milk-shake | 27 | 15 min | 548 → 716 (churros: 1.496) |
| Chocolate quente | 35 | 8 h | 216 → 252 (baião de dois: 256) |

- Com volta a cada 15 min ou mais, nenhuma bebida vira o prato que mais rende. O café já liderava a cada minuto até o nível 21; do
  27 em diante passa o petit gâteau por 5%, mas segue rendendo só 3 moedas por porção, e aí quem limita é o salão.

## 2026-12-23 — O jogador escolhe quantas porções temperar

**Pedido do usuário:** dividir o tempero entre as receitas do balcão, para ter o retorno mais rápido. Substitui "Quanto cobre" de
[Tempero vai no prato à mão](#2026-12-23--tempero-vai-no-prato-à-mão-e-combina-com-alguns).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Quantidade | 10, 50 ou Tudo por clique, e clicar de novo soma | Como o "Levar 1, 5 ou 10" da Loja. Campo de número e botões de − e + descartados: mais passos por balcão |
| Onde se escolhe | Na barra do item na mão. O cartão do balcão usa a mesma e diz a quantas porções vai | O cartão acabou de perder texto; um seletor nele traria de volta a poluição |
| Escolha inicial | Tudo, depois a última usada, guardada no navegador | Quem não quer dividir não precisa escolher |
| "Dividir" entre todos de uma vez | Descartado | Poria tempero também nos pratos que não combinam, e escolher onde pôr é a graça |
| Balanceamento | Sem mudança | O total que o pote devolve é o mesmo, só chega antes |

## 2026-12-23 — Tempero vai no prato à mão, e combina com alguns

**Pedido do usuário:** pôr o tempero direto no prato, escolhendo o balcão, e a poção escolhendo o fogão. Substitui "Onde age" de
[Temperos e poções: a Despensa](#2026-12-23--temperos-e-poções-a-despensa). Regras: GDD §4. Como aparece na tela:
[Despensa na barra](interface.md#2026-12-23--despensa-na-barra-e-o-balcão-em-números).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Quanto cobre | Um clique tempera o balcão inteiro, até onde o pote der, e só gasta o que temperou | Um pote por clique descartado: uma feijoada pediria 6 cliques |
| Combinação | Cada tempero paga 1 moeda a mais em 3 pratos | Com o bônus igual em todo prato, escolher o balcão seria trabalho, não escolha |
| Ordem de saída | As porções temperadas saem primeiro; prato novo chega sem tempero | O jogador vê logo o retorno do que pagou |
| Um tempero por balcão | O outro só entra quando as porções temperadas acabam | Dois na mesma pilha não caberiam no número do balcão |
| Vizinho | Paga o preço do cardápio e leva primeiro as porções sem tempero | O tempero é do dono; um pedido grande ainda pode levar temperadas, e o bônus delas se perde |
| Ensinar | "Toque de tempero" passa a contar porções temperadas no balcão, e "Pressa na cozinha" (nível 13) pede uma poção | Pedido do usuário. As duas abrem fora das 3 vagas |
| Total de moedas do salão | O `dining` deixa de somar o que foi vendido; `coins_earned_total` fica sem uso | Só o `kitchen` sabe o preço com o bônus, e ninguém lia aquele total |

**Simulação completa** (o mesmo robô, agora temperando balcão a balcão e preferindo as combinações; 20 sementes por ritmo;
diferença de até uns 2% é ruído). Temperos e poções juntos:

| Ritmo | Dias até o nível 30 | Ganho por dia | Saldo no nível 30 |
|---|---|---|---|
| 1× por dia | 25,7 → 26,2 | +10% | 32 → 78 mil |
| 2× por dia | 16,3 → 17,1 | +6% | 51 → 100 mil |
| A cada 3 h | 11,4 → 10,6 | +14% | 92 → 126 mil |
| A cada 1 h | 9,2 → 8,6 | +16% | 75 → 117 mil |
| A cada 15 min | 7,0 → 7,0 | +12% | 49 → 112 mil |
| 2 h por noite | 13,9 → 14,1 | +10% | 34 → 56 mil |

- **Temperos** rendem de 7 a 10% das vendas, já descontado o custo; sem as combinações, seriam de 4 a 7%.
- **O atraso de quem entra 2× por dia (5%)** vem do dinheiro posto em potes e do tempo gasto temperando, em vez de cozinhar. O
  robô que só compra pote com folga de caixa não atrasa e ainda ganha 3% a mais por dia.

**Custo aceito:** sobram de 22 a 63 mil moedas a mais no nível 30; as peças de 10 mil ou mais somam 411 mil. E voltar à versão
anterior depois de publicar trava quem tiver balcão temperado: antes, zerar `seasoning_key` e `seasoned_servings` em `kitchen.counters`.

## 2026-12-23 — Cinco pratos do nível 31 ao 35

**Pedido do usuário:** continuar o cardápio depois do nível 30, com 2 bebidas (eram só 3 em 41 pratos, a última no nível 10).

| Prato | Nível | Estilo | Fogo | Porções × preço | Custo | Lucro |
|---|---|---|---|---|---|---|
| Limonada suíça | 31 | rápido, bebida | 21 min | 60 × 12 | 216 | 504 |
| Escondidinho | 32 | para render | 14 h | 340 × 12 | 1.224 | 2.856 |
| Filé à parmegiana | 33 | especial | 3,5 h | 78 × 22 | 515 | 1.201 |
| Chocolate quente | 34 | para render, bebida | 6 h | 190 × 13 | 741 | 1.729 |
| Torta holandesa | 35 | especial | 9 h | 110 × 26 | 858 | 2.002 |

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Bebidas | Uma rápida e uma para render | Todas as bebidas até aqui eram rápidas |
| Filé à parmegiana | 78 porções | Com 84, quem entra a cada 3 h ganharia 43% mais moedas |
| Torta holandesa | 9 h | Com 8 h, quem entra a cada 6 h ganharia 45% mais, e ela seria a melhor em quase todo ritmo |
| Favoritos | Caíque, Bia, Malu, Téo e Breno trocam o 3º favorito pelos pratos novos | Todo prato precisa de fã. Até chegar lá, o jogador vê os outros dois favoritos deles |

**Conta** (salão cheio, 550 clientes/h, fogões no nível 3, melhor mistura de dois pratos; sem noite, missões nem limite de
balcões, então serve para comparar, não para prever). Moedas por hora, nível 30 → 35:

| Volta a cada | 10 fogões | 20 fogões |
|---|---|---|
| 15 min | +12% | +6% |
| 1 h | +2% | +4% |
| 3 h | +32% | +10% |
| 6 h | +4% | +1% |
| 8 h | 0% | 0% |
| 12 h | +16% | +6% |
| 24 h | +16% | +16% |

Cada prato novo é o melhor em algum ritmo, e bolo de festa, salmão, moranga e baião de dois seguem na lista. Do 30 ao 35
são pelo menos 2 dias de salão cheio sem parar; com 10 fogões e uma visita por dia, uns 6.

**Custo aceito:** quem entra a cada 3 h com poucos fogões ganha bem mais moedas, e quem entra a cada 8 h só ganha XP.

## 2026-12-23 — Temperos e poções: a Despensa

**Pedido do usuário:** mais uma forma de investir, que acelere o preparo ou aumente o que cada porção paga, com retorno
conforme as porções são servidas. Mexer um pouco no ritmo dos níveis, ou ajudar menos quem entra pouco, foi aceito. Regras
e números: GDD §4.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Bônus do tempero | Moedas fixas por porção | O jogador sabe quanto o pote devolve antes de comprar. Porcentagem do preço descartada: o mesmo pote devolveria de 600 a 3.000 moedas, o arredondamento comeria o bônus dos pratos baratos e a resposta certa seria sempre o prato mais caro |
| Tamanho do pote | 50 ou 80 porções, e compra de 1, 5 ou 10 potes | Pedido do usuário: comprar aos poucos. A primeira proposta tinha potes de 600 a 1.500 porções |
| Salgados e doces | Salgado: custa 60% do que devolve. Doce: rende mais porções e devolve o dobro do que custa, mas demora mais a acabar | Pedido do usuário: temperos com propriedades diferentes. Pote que serve em qualquer prato descartado: não haveria escolha |
| Onde age | Na venda, sozinho, o mais forte primeiro | Temperar cada fornada descartado: seria mais um clique por prato, e no balcão as porções do mesmo prato dividem um preço só |
| Duração | Conta porções, não horas | Como o boost de XP: quem entra pouco não perde nada |
| Poção | Uma por prato, no máximo metade do tempo dele | Ver a simulação: sem limite, quem entra 1× por dia chegaria ao nível 30 até 39% mais cedo |
| Tempo ganho | Vira prazo antes de estragar | Igual ao fogão melhor, que também não encurta o prazo total |
| Níveis | Um item por nível, do 10 ao 27, perto de um prato com que combina | Pedido do usuário: não vir sempre de dois em dois |
| Melhoria permanente | Descartada | Seria renda sem fim, e não um investimento que se repete |
| Desafios de ganhar moedas | O bônus do tempero conta | É dinheiro dos clientes do salão, como o desafio pede. Ficam um pouco mais fáceis para quem tempera |
| Vizinho | Paga o preço do cardápio e não gasta o pote | O pote é do dono, e o apetite do visitante (§12) já é medido pelo preço que ele vê |
| Claude, o vizinho | Não usa a Despensa | "Toque de tempero" fica aberta para ele para sempre, sem ocupar vaga. Aceito: ele joga bem sem isso |

**Simulação das poções** (robô simples, 10 fogões, sem compras, missões nem boost; o ritmo de base difere até 30% dos robôs
anteriores, então vale a comparação, não os dias). Quanto antes ele chega ao nível 30:

| Ritmo | Uma por prato, até metade (escolhida) | Uma por prato, sem limite | Quantas quiser |
|---|---|---|---|
| 1× por dia | igual | 15 a 30% | 24 a 39% |
| 2× por dia | igual | 15 a 27% | 23 a 28% |
| A cada 3 h | 13% | 14 a 18% | 18% |
| A cada 1 h ou menos | igual | até 1% | até 1% |
| 2 h por noite | 2% mais tarde | 6% mais tarde | 6 a 7% mais tarde |

**Simulação completa** (robô que também compra móveis e fogões, faz missões, usa o boost e erra como gente; 10 fogões, 20
sementes por ritmo, sem vizinhos; os desafios entram como um valor fixo de moedas por dia, e diferença de até 1,5% é ruído). Temperos e poções juntos, usados com critério: ele enche os fogões antes de
comprar pote e só usa poção quando compensa.

| Ritmo | Dias até o nível 30 | Ganho por dia | Saldo no nível 30 | Poção em todo prato de 2 h ou mais, sem critério |
|---|---|---|---|---|
| 1× por dia | 25,7 → 25,8 | +8% | 32 → 69 mil | 5% mais tarde, −16% de ganho |
| 2× por dia | 16,3 → 16,4 | +8% | 51 → 90 mil | 16% mais tarde, −25% |
| A cada 3 h | 11,4 → 10,4 | +13% | 92 → 113 mil | igual, −13% |
| A cada 1 h | 9,2 → 8,5 | +14% | 75 → 103 mil | 7% mais cedo, −4% |
| A cada 15 min | 7,0 → 6,8 | +12% | 49 → 107 mil | 4% mais cedo, +3% |
| 2 h por noite | 13,9 → 13,9 | +9% | 34 → 48 mil | igual, −6% |

- **Temperos** não mudam o ritmo e rendem de 4 a 7% das vendas, já descontado o custo (o cartão fidelidade, de 5 a 6%). Comprar
  pote antes de encher os fogões atrasa de 3 a 6% quem entra 1× ou 2× por dia ou joga à noite: falta moeda para cozinhar.
- **Poções** adiantam de 3 a 9% quem volta no mesmo dia. Com 1 ou 2 visitas por dia, o prato ficaria pronto antes da volta de
  qualquer jeito, e a poção é dinheiro perdido.

**Custo aceito:** sobram de 14 a 58 mil moedas a mais no nível 30; as peças de 10 mil ou mais somam 411 mil. E dá para gastar mal,
em poção que não adianta a volta do jogador.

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
