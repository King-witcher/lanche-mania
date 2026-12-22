# Registro de decisões

Formato: data — decisão — motivo. Mais recente no topo.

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

## 2026-12-22 — Até 8 garçons: entram Wesley e Ivo; Malu vira adulta

**Problema** (levantado pelo usuário): depois do nível 15 não entrava mais
garçom, e o salão parava de crescer com metade do jogo pela frente.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Limite | De 6 para 8: o 7º no nível 18, o 8º no 21 | Lugares úteis vão de 42 para 56. Simulado: entrando a cada 1 h, o nível 30 vem cerca de 1 dia antes (8,6 → 7,6); nos outros ritmos, quase igual. Com 10, quase nada muda |
| 7º garçom | Wesley: joga futsal, é fã do Neymar | A primeira ideia, uma juíza de várzea, pareceu forçada ao usuário |
| 8º garçom | Ivo: mágico amador, de pele clara levemente bronzeada | Tom de pele escolhido pelo usuário |
| Malu | De criança cientista para bióloga e professora universitária, com roupa comum | Pedido do usuário: a criança destoava. As conversas dela foram reescritas; chave e pratos favoritos ficaram |
| Arte | Os três em SVG provisório | O Codex segue sem cota (lista na decisão da arte provisória, abaixo) |

## 2026-12-22 — SVG versionado como fonte; o jogo continua com PNG

**Problema** (levantado pelo usuário): os SVGs dos 8 clientes e das 5 peças estavam fora do
git, e mudar um detalhe dependia de um arquivo que só existia em um computador.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Fonte | `art/svg/` guarda um SVG por PNG, e `art/draw/`, o código que os desenha (`npm run art:draw` e `art:png`) | Pedido do usuário. Mudar uma cor no código muda as 8 poses de uma vez |
| No jogo | Continuam os **PNGs** | Medido no Pixi, com essas 71 imagens: em um processador 4× mais lento, o SVG leva de 65 a 220 ms para carregar (PNG: 30 a 35 ms) e trava a página de 45 a 195 ms (PNG: nada). Depois de carregados são iguais, porque os dois viram a mesma textura |
| O que o SVG daria | Descartado: 1,8 MB a menos de download | É ~4% da arte (as outras 332 imagens são PNG), e cada personagem precisaria dizer qual formato usa |
| Bianca | Sem roxo: batom preto, blazer, correntes prateadas e polainas | Pedido do usuário |
| Letícia | Cabelo preto e roupa toda preta, no lugar da jaqueta rosa, da saia jeans e das botas brancas. O coração e as pulseirinhas seguem coloridos | Pedido do usuário. O que a separa da Bianca é o corte: casual, sem renda nem correntes |

## 2026-12-22 — Arte provisória em SVG enquanto o Codex está sem cota

**Problema** (levantado pelo usuário): com o Codex no limite de imagens, 8 clientes e 5 peças
prontos no código estavam parados, só à espera do desenho.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Quem desenha | O Claude, em SVG por código, **só nesta falta de cota** | Pedido do usuário. A regra continua: imagem nova sai do Codex |
| Estilo | O da arte aprovada: mesmo contorno, cores chapadas, um tom de sombra e luz de cima à esquerda | Precisa conviver com o elenco e os móveis do Codex na mesma cena |
| Onde entram | Direto no jogo, nos arquivos definitivos de `public/sprites/` | A troca só sobrescreve os PNGs, sem mexer em código nem em dados salvos |

**A refazer no Codex**, quando a cota voltar (jobs e preparo em `asset-drafts/_ferramentas/`):

- Clientes: Bianca, Letícia, Renata, Malu, Farid, Zuleide, Breno e Otávio.
  `jobs-elenco-2.mjs` (frente, depois costas), `gen.mjs` para `v16-elenco` e `process-elenco-2.mjs`.
  A Malu mudou (adulta): o texto dela nos jobs precisa ser reescrito antes, a partir de `characters.md`.
- Garçons: Wesley e Ivo. Ainda sem jobs; visual em `characters.md`.
- Parede: tapeçaria do elefante, espelho de gala e relógio de sol.
  `jobs-linhas.mjs`, `gen.mjs` para `v15-linhas` e `process-linhas.mjs`.
- Portas: industrial e indiana. Os mesmos jobs, e `process-portas.mjs`.

Os SVGs ficam guardados em `art/` mesmo depois da troca (ver a decisão acima).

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

## 2026-12-22 — Mais 8 clientes no elenco

**Problema** (levantado pelo usuário): com a lanchonete cheia, as mesmas pessoas voltam
o tempo todo. No fluxo máximo (240 clientes/h), cada um dos 18 aparece cerca de 13 vezes por hora.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Quantos | 8, de 18 para 26 clientes: cerca de 9 aparições por hora cada | Com 4 a diferença seria pequena. Com 8, os pratos do nível 1 ao 19 seguem com até 2 fãs; com mais gente, também passariam a 3 |
| Quem | Bianca e Letícia (pedidas pelo usuário), Renata (a grávida pedida), Malu, Farid, Zuleide, Breno e Otávio | Ofícios que faltavam, e mais histórias para quem só tinha uma |
| Fãs por prato | Até 3 (eram 2) | São 11 pratos do nível 20 em diante para 26 pessoas. Com o elenco maior, 3 fãs pesam quase o mesmo que 2 pesavam |
| Variedade | Natural, sem vitrine (pedido do usuário): Farid é árabe e amigo do Samir, Malu é morena clara, Breno perdeu o aparelho auditivo | Uma característica só para representar um grupo soa forçada |
| Renata | É quem sabe de toda fofoca do bairro, sempre sobre bobagens | Pedido do usuário. Fofoca que machuca fica fora |
| Aurora | Menos formal: rica, viajada, humilde e respeitada por todos. A mania de chuva fica, mais leve | Pedido do usuário. O visual não muda |
| Artistas reais | Só o nome e o carinho de fã | Sem letra, logotipo ou assunto da vida dos artistas |

**Pendente:** a arte definitiva dos 8. Já estão no salão com a provisória (ver "Arte provisória
em SVG"). Quem vier depois sem arte espera em `catalog/content/cast-awaiting-art.ts`, e um teste
avisa quando os arquivos chegarem.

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

**Pendente:** a arte definitiva de 5 das 37 peças novas: portas industrial e indiana, tapeçaria
do elefante, espelho de gala e relógio de sol. Já estão na loja com a provisória (ver "Arte
provisória em SVG"). Peça futura sem arte espera em `catalog/content/awaiting-art.ts`, e um teste
avisa quando os arquivos chegarem. As costas das quatro cadeiras novas são provisórias: arte aprovada, recolorida por código.

**Arte antiga trocada:** o fogão industrial passou de cinza-azulado a ferro preto, para
não parecer o fogão simples, e o piso de mármore perdeu as manchas. Piso de madeira,
ladrilho, tijolinhos e parede listrada ganharam textura no lugar das cores chapadas.

**Efeito no equilíbrio:** nenhum número antigo mudou, e o teto de +50% da decoração
segue o mesmo. Fica mais fácil chegar a ele sem gastar piso, por mais moedas. Não foi simulado.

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

## 2026-12-22 — Reclamação atrasada não aparece com comida no balcão

**Problema:** a cena encena os clientes perdidos depois da sincronização. Quem
voltava de uma ausência e servia logo via gente reclamar "Sem comida!" com o
balcão cheio. Além disso, sair para outra página e voltar recriava a cena com o
contador zerado e podia repetir reclamações antigas.

**Decisão** (aprovada pelo usuário): com comida em algum balcão, a cena descarta
as reclamações pendentes, e quem já vinha pela rua vai embora sem entrar. O
total já encenado sobrevive à cena (`scene-canvas.tsx`). Só a animação muda:
reputação e totais continuam os do servidor, e o aviso de ausência segue
contando os perdidos quando são mais de 2.

## 2026-12-22 — Personagens com nome, conversas e a bicicleta

**Problema:** todo garçom tinha a mesma arte, até a Joana, e os clientes eram
figurantes sem nome.

**Decisão** (pedida pelo usuário):
- **Elenco fixo** no catálogo: 18 clientes e 6 garçons, com nome, personalidade
  e falas. O garçom é reconhecido pelo nome já gravado em `dining.waiters`, então
  não houve migração. O desenho antigo do garçom ficou com o Juninho.
- **Conversas** gerais, de amigos e de rixa. São conteúdo (dados), não código.
  Um balão por vez no salão, para dar tempo de ler; cada diálogo descansa 8 min.
- **Fé com respeito**: Dona Teresa volta da missa e Dalva é da umbanda (o
  culto é a *gira*, no *terreiro*). As duas são amigas e se interessam pela
  fé uma da outra. A conversa volta no máximo uma vez a cada 25 min.
  As rixas são sobre coisas do dia a dia (dominó, bolo, rádio, mesa); nunca
  sobre origem ou fé.
- **Fé também no dia a dia** (pedido do usuário): Teresa e Dalva abençoam e
  saúdam os garçons, que respondem na mesma linguagem ("Amém", "Axé",
  "Saravá"). As duas têm o mesmo número de falas desse tipo. Só termos da
  umbanda para a Dalva, sem misturar saudações do candomblé.
- **Origem sem caricatura**: Kenji é fotógrafo, Samir é livreiro, Oksana é
  florista, Min-ji é ilustradora. O ofício define a pessoa e as falas.
- **Equipe diversa, sem papel marcado**: a primeira versão concentrava as pessoas
  negras entre os garçons e tinha uma senhora de lenço servindo mesa, o que soa
  como estereótipo. Tião e Dona Cida foram redesenhados. Pessoas
  negras aparecem em papéis variados (Nina conserta, Caíque é contador, Dalva é
  enfermeira), nunca concentradas em quem serve.
- **Quem chega prefere companhia**: em 40% das vezes, vem alguém que tem
  história com quem já está no salão. Sem isso, com a mesa ocupada por poucos
  segundos, as conversas específicas quase nunca aconteceriam.
- **Teresa e Dalva se encontram mais** (pedido do usuário): com uma no salão, a
  outra tem 25% de chance de ser a próxima a chegar. Só o encontro ficou mais
  comum; o descanso de 25 min da conversa sobre fé continua.
- **Bicicleta**: anda sempre no mesmo sentido da rua, então basta uma vista.

**Custo aceito:** quem conversa segura a cadeira por mais alguns segundos na
tela. O pagamento não espera a conversa e o servidor não é afetado.

**Alternativas descartadas:** guardar no servidor quem visitou (é só
cosmético); vários balões ao mesmo tempo (ninguém consegue ler).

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

## 2026-12-22 — A porta abre para cada cliente

**Problema:** a porta era um retângulo pintado na parede, e o cliente surgia
na frente dela, já dentro da sala.

**Decisão** (pedida pelo usuário): a parede tem um vão de verdade. O cliente
para do lado de fora, a porta abre para dentro, ele atravessa e ela fecha; na
saída, a mesma coisa. Passa um por vez, e a porta fica aberta enquanto houver
alguém esperando. É cosmético: não muda economia nem tempo do servidor. No
modo de edição ela aparece fechada, para não cobrir o piso.

**Como:** `play/ui/scene/door/`. A folha e o batente são desenhos do Codex
vistos **de frente**, e a cena os inclina no plano da parede. Assim um único
desenho serve para qualquer ângulo da abertura, sem depender do gerador
acertar a perspectiva.

**Alternativa descartada:** quadros prontos da porta abrindo (mais imagens,
cada uma com o ângulo errado de um jeito).

## 2026-12-22 — O cliente paga na tela quando termina de comer

**Problema:** a sincronização soma as vendas de uma vez, então o saldo subia
e um aviso detalhava moedas, XP e reputação antes de o cliente entrar na
lanchonete.

**Decisão** (pedida pelo usuário): moedas e XP sobem da cabeça do cliente ao
terminar de comer, e só então o saldo e a barra de XP da tela sobem. O aviso
de vendas ficou só para ausências longas. A regra do servidor não mudou: ele
credita na sincronização, e a tela desconta o que os clientes em cena ainda
não pagaram (`play/ui/state/hall-guests.ts`). `SyncSummary.sales` diz o prato
e o preço de cada venda, então cada cliente pede e paga o prato que comeu.

**Custos aceitos:** o dinheiro demora até ~1 min para poder ser gasto na tela;
nível novo e missão concluída são avisados na sincronização, às vezes antes de
o cliente pagar. Se a cena não consegue encenar alguém, o valor entra no saldo
em no máximo ~5 min.

**Alternativas descartadas:** pagar quando o garçom entrega o prato (pagar no
fim fecha melhor a visita); o servidor creditar só depois de o cliente comer
(muda a simulação e o progresso offline por um efeito visual).

## 2026-12-22 — Vizinhos na cidade, com favoritos e terreno reservado

**Problema:** os vizinhos só existiam numa lista. Pôr os cafés deles na
cidade levanta três perguntas: o que fica onde não há vizinho, o que fazer
quando há vizinhos demais e o que acontece quando a lanchonete cresce.

**Decisão** (proposta aprovada pelo usuário):
- O café do vizinho **substitui um prédio comum** nos dois quarteirões cujas
  fachadas olham para a lanchonete. Sem vizinho, fica o prédio de sempre.
- **8 lotes** (`CITY_LOTS`), sem limite de vizinhos no jogo. O favorito tem
  lote garantido, por isso há no máximo 8 favoritos; o resto vai para quem
  jogou por último. "Jogou por último" é até quando o salão foi simulado
  (`dining.last_simulated_at`): um pedido ou ajuda de vizinho também conta.
- Entre os escolhidos, a ordem é favorito e depois conta mais antiga, para as
  casas não trocarem de lugar a cada vez que alguém joga. Com mais de 8
  vizinhos, quando um entra e outro sai, as casas entre os dois andam um lote:
  aceitável, porque guardar o lote de cada um pediria mais uma tabela.
- O **terreno de 20×20 é reservado desde o início** (`MAX_CAFE_SIZE`): ampliar
  avança sobre o jardim, e ruas, prédios e vizinhos não saem do lugar.

**Alternativas descartadas:** lotes vazios à espera de vizinhos (a cidade
pareceria abandonada, ainda mais numa casa com poucos jogadores); mostrar
todos os vizinhos (a cidade teria de crescer com eles); mostrar só favoritos
(quem nunca favoritou não veria ninguém).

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

## 2026-12-22 — Imagens sempre pelo Codex; referência de estilo

**Decisão** (pedida pelo usuário): toda imagem nova do jogo é gerada com o
Codex CLI, inclusive quando a necessidade aparece dentro de outra skill. O
passo a passo está na skill `generate-art`. A referência de gosto é o desenho
da Mini Fazenda: cartoon alegre de jogo social, formas gordinhas, contorno
grosso, cores vivas. Vale como traço geral; a regra 10 continua: os prompts
não citam nem anexam jogos existentes, e nada deles é refeito.

**Motivo:** objetos desenhados por código (as primeiras árvores do fundo
eram círculos num palito) destoam dos sprites e ficam pobres.

## 2026-12-22 — Fundo da cena: um bairro com trânsito

**Problema:** fora da sala havia só uma cor chapada; a lanchonete flutuava
no nada. A primeira versão (uma rua só, com gramado infinito) dava contexto,
mas não parecia cidade, e as lojas saíam tortas em relação à rua.

**Decisão** (pedida pelo usuário): a lanchonete ocupa um quarteirão de uma
cidade com ruas cruzadas, prédios, praças e carros. Clientes chegam de carro,
descem na guia amarela em frente à porta e vão embora de táxi ou carro de
aplicativo; cerca de 1 em 4 vem e volta a pé. É tudo **cosmético**: encena os clientes que o
servidor já contou e não muda economia nem tempo.

**Para não roubar a atenção:** prédios e árvores têm as cores 50% clareadas,
os carros 30%, e nada ali é clicável.

**Limite do mapa:** a cidade é finita e sorteada de forma fixa (é
sempre a mesma cidade). A câmera não sai dela, e o zoom
para fora vai até 45% do zoom que enquadraria a maior sala.

**Como:** `play/ui/scene/backdrop/`. Chão e ruas por código; o resto são
sprites do Codex em `public/sprites/backdrop/` (3× a cena). O gerador erra o
ângulo 2:1 mesmo com guia, então o preparo mede as duas arestas do chão e
endireita cada prédio. Os carros respeitam semáforo (não desenhado),
distância e cruzamento livre; carro que não chega em 30 s é
cancelado e o cliente vai a pé, para o trânsito nunca prendê-lo.
Todas as medidas do bairro são pares, em pisos: as lajotas da calçada (2 × 2)
continuam a grade do piso da lanchonete. Quem espera carro forma fila na guia
(`actors/taxi-stand.ts`): cada um no seu lugar, e o primeiro pega o primeiro
carro que chegar.

**Alternativas descartadas:** cidade infinita gerada conforme a câmera (mais
código, sem ganho com o zoom limitado); carros que fazem curva (exigiria
mais vistas de cada carro).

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

## 2026-12-22 — Botão principal verde

**Decisão** (pedida pelo usuário): o botão principal (`gm-btn-primary`) deixa
de ser terracota e passa a verde em todo o jogo. O terracota se confundia com
o vermelho de vender e descartar, que agora é a única cor de ação destrutiva.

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

## 2026-12-22 — Arte: sprites cartoon chapado gerados com o Codex

**Decisão** (escolhida pelo usuário entre duas amostras): estilo "cartoon
chapado": contorno marrom-escuro grosso (#3b2414), 4–6 cores chapadas por
objeto, um tom de sombra, luz de cima à esquerda. Venceu a alternativa em
degradê e brilho inspirada em jogos sociais de navegador, que perdia
detalhe no tamanho do jogo. Os prompts descrevem só traços gerais do
estilo, nunca um jogo existente (regra 10).

**Como foi feito:** imagens geradas com a geração de imagem embutida do
Codex CLI, com fundo transparente. Móveis em isométrico 2:1 com um
**guia de projeção** anexado: wireframe da caixa ou, para cadeira de costas
e aquário, das partes (assento + encosto, armário + tanque). Mais uma peça
aprovada como referência de estilo; a versão de costas leva a de frente
como referência de design ("a mesma cadeira, girada"). Sem guia, o modelo
erra a perspectiva. Rascunhos em resolução cheia e scripts ficam em
`asset-drafts/` (fora do git).

**Formato no jogo** (`public/sprites/`): PNG a 6× a escala da cena
(nítido no zoom máximo 3× em tela 2×). A imagem de cada móvel tem a largura
exata da sua pegada e termina no canto da frente (peças menores que a casa
ficam centralizadas dentro dela), então a cena só posiciona, sem ajuste por
peça. Proporções, em px da cena: assento da cadeira ~18, tampo da mesa 32,
topo do encosto ~44, pessoa 64; mesa nova precisa ficar bem acima do assento. Rotação 90 espelha a arte de 0; 180/270 usam `back`
(cadeiras) espelhado. `visual.height` passou a medir o topo da arte
(área de clique, balões, prato na mesa). Personagens (12 clientes e o garçom)
têm frente/costas, espelhados para as 4 direções, com parado, 2 passos e
sentado; a passada intercala passo e parado. Todas as poses de uma vista
saem **numa única imagem**, para o personagem não mudar de uma pose para
outra, e são recortadas alinhadas pela cabeça. Sem sprite (ou se falhar ao carregar), a
cena volta ao placeholder por código.

**Alternativas descartadas:** SVG vetorizado: a arte é raster, vetorizar
perde qualidade e o Pixi rasteriza SVG de qualquer jeito; PNG a 6× cobre
o zoom. Desenhar à mão em SVG: acabamento muito abaixo do gerado.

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

## 2026-12-21 — A tela explica as mecânicas

**Problema:** jogando, a reputação e os clientes/h mudavam sem explicação.
Uma cadeira longe da mesa não contava como lugar e nada avisava; clientes
perdidos com o balcão vazio derrubavam a reputação sem ligar causa e efeito.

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

## 2026-12-21 — Vizinhos: visitar, pedir comida e ajudar

**Decisões do usuário:** todo jogador é vizinho automaticamente (sem
convites); a visita usa uma transação **revertida** (vê o salão do vizinho
simulado até agora sem gravar nada); escopo = visitar + ajudar, mais **pedir
comida no vizinho** para participar do negócio dele, ganhando XP com limite.

**Regras (GDD §12)** e o porquê dos números (`catalog/content/neighbors.ts`):

- **Pedido = o visitante vira cliente.** Paga o preço do cardápio, o dinheiro
  vai para o dono, e cada porção dá 1 XP aos dois (o dono ganha como de
  qualquer cliente, §7). É uma troca de moedas por XP: 2–9 moedas por XP,
  conforme o prato.
- **Risco de farm:** dois jogadores combinados trocam moedas entre si (soma
  zero) e geram XP dos dois lados; e o balcão não estraga, então o pedido
  contornaria o gargalo de lugares (o truque do café coado que a decisão de
  XP por cliente fechou). Por isso o limite fica no **pedido**, não só no XP
  do visitante: sem apetite, não há pedido, e o XP do dono fica limitado
  junto.
- **Apetite = `5 + nível` porções por 24 h (janela móvel), somando todos os
  vizinhos.** Nível 1: 6; nível 10: 15; nível 20: 25. Comparação com quem
  entra a cada 4 h (~125 XP/dia em média até o nível 10, ~190 até o 20; o
  ritmo *no* nível é maior, então as porcentagens são um teto): o visitante
  ganha até ~10–13% a mais por dia e uma dupla que se visita todo dia, até
  ~25% (visitante + dono). Com k jogadores visitando o mesmo dono, o XP
  dele vindo de vizinhos é `(k − 1) × (5 + nível)`; aceito por ser jogo
  caseiro com 2–3 pessoas. Ajuda sem dominar; os lugares continuam sendo a
  alavanca principal. Janela móvel em vez de "virada do dia": sem fuso
  horário e sem corrida à meia-noite; a barra da visita mostra o apetite e
  quando ele volta.
- **No máximo metade do balcão por pedido** (achado da revisão de design):
  sem isso o visitante podia esvaziar o balcão e os clientes do dono iriam
  embora (−0,5 de reputação cada), o que contradiz "visitante nunca
  atrapalha".
- **Pedido não mexe na reputação nem nas missões do dono**, para não virar
  atalho de reputação (+0,2 por porção) nem de missão "sirva N clientes".
- **Ajudar: 3 por vizinho a cada 24 h**, `10 + 2 × nível` moedas e 2 XP por
  ajuda. Só ações que ajudam (etapa de preparo, limpar estragado): visitante
  nunca atrapalha o dono. As moedas são novas, por isso pouco.

**Arquitetura:** módulo novo `social` (registro `social.neighbor_actions` e
os limites). O `play` trava as **duas** lanchonetes em ordem de `player_id`
(sem deadlock), simula o salão do dono antes de mexer nos balcões dele e não
simula o do visitante (preserva o resumo "enquanto você estava fora" dele).
Custo aceito: quando o visitante pede ou ajuda, a sync do dono é gravada e o
resumo de clientes daquele intervalo some dos avisos do dono; ele vê, em
troca, o aviso do que o vizinho fez.

**Alternativas descartadas:** convites/aceite (burocracia num jogo caseiro);
gravar a sync do dono a cada visita (apaga o resumo dele); XP do visitante
proporcional às moedas (mais opaco que "1 XP por porção"); permitir pedir
sem XP depois do limite (o dono seguiria farmando XP); ampliar exigindo
vizinhos (trava quem joga sozinho).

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

## 2026-12-21 — Salão: a animação encena os clientes reais

**Problema:** a cena gerava clientes por conta própria (um a cada 4–20 s),
enquanto o servidor, com 4 lugares e reputação 50, recebe ~15 clientes/h (um
a cada ~4 min). O jogador via gente chegando, esperando e indo embora sem
que o balcão baixasse nem as moedas subissem, e o garçom não levava nada:
parecia que precisava servir à mão.

**Decisão:** a cena só encena os clientes que a última sincronização
reportou (`lastSync.customersServed` / `customersMissed`, até 8 e 2 por
vez). O garçom busca o prato no balcão e leva à mesa; o balão do cliente
mostra o prato que ele pediu. Sync de fundo de 30 s → 15 s, para a cena
ficar perto do servidor.

**Alternativa descartada:** manter clientes "de ambiente" pela taxa (mente
para o jogador) ou prever no navegador as chegadas exatas a partir de
`arrival_carry` (mais preciso, mas duplica a regra da simulação no cliente).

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

## 2026-12-21 — Rodada inicial

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Identidade | Jogo original "Lanche Mania", inspirado no gênero, sem nome, arte, personagens ou visual de jogos existentes | Mecânicas do gênero, casca própria |
| Tempo | Tempo real, progresso offline calculado por timestamps | Ritmo de "voltar mais tarde"; tempo acelerado descartado |
| Prato estragando | Sim: janela `freshMs` por receita, depois estraga e precisa limpar | Planejamento é parte do gênero |
| Preparo | Etapas com cliques (1–4 por receita) antes de cozinhar | Mais fiel ao gênero que clique único |
| Clientes | Animação cosmética no cliente, cálculo autoritativo e determinístico no servidor | Evita trapaça e permite progresso offline |
| Social | Fora da v1, modelagem por `player_id` preparada (revista em 2026-12-21, "Vizinhos") | Chegar rápido ao jogável |
| Economia | Moedas + premium (Grãos de Ouro) ganho só jogando | Sem dinheiro real |
| Escopo v1 | Núcleo + editor de layout + ampliação + reputação + missões | — |
| Render | PixiJS (cena) + React/Tailwind (UI) | Phaser impõe estrutura própria; DOM/CSS não escala |
| Arte | Sprites PNG cartoon chapado em `public/sprites/` via `visual.sprite` (revista em 2026-12-22) | Placeholders por código como reserva |
| Plataforma | Desktop primeiro, funcional no mobile | — |
| Rede | Jogo acessível na rede local (`npm run dev:lan`) | Jogar em PCs diferentes |
| Banco | postgres.js, SQL na mão, sem ORM | Controle fino de queries e desempenho |
| Migrações | `.sql` por módulo + runner próprio com checksum | Zero dependência |
| Auth | Implementação própria (scrypt + sessão no banco), porta para OAuth | Controle total; Discord/Google/OIDC depois |
| Login v1 | Usuário + senha, cadastro aberto | — |
| Pacotes | npm | — |
| Idioma | Código em inglês; jogo e docs em pt-BR | — |
| Arquitetura | Hexagonal pragmática por módulo; `play` orquestra módulos | Estrita gera cerimônia demais; slice simples estrutura de menos |
| Testes | Mínimo: Vitest nas regras de domínio críticas | — |
| Música | Loop sintetizado com Web Audio (`play/ui/audio/`), partitura em código; harmonia de café jazz comum (I–VI7–ii–V, iv emprestado na ponte), melodia original | Sem arquivos/licenças e tamanho zero; inspirado no clima do gênero sem copiar melodia de jogo existente. Arquivo de áudio gravado descartado por ora |
| Fluxo com Claude | CLAUDE.md raiz + por módulo, skills, subagentes | Hooks e docs vivos não pedidos (GDD/decisões mantidos como referência leve) |
