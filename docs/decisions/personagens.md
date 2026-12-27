# Decisões: Personagens

[Índice de decisões](../decisions.md). Mais recente no topo.

## 2026-12-27 — Falas de Natal, só enquanto ele dura

Pedido do usuário: falas especiais, com uma chance boa de aparecer, sobretudo nas despedidas.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Até quando | As datas da coleção de Natal, até 6 de janeiro | Uma data só para loja, decoração e falas: elas somem e voltam juntas. Só até o dia 25 descartado: já tinha passado |
| Onde ficam | `talk`, dentro do evento | Qualquer evento futuro pode ter as suas. Ficam fora de `DIALOGUES`, que também diz quem é amigo de quem |
| Chance | 65% nas despedidas, 40% ao chegar e ao comer, 35% nas conversas | O resto continua sendo a fala de sempre, para ninguém virar disco riscado |
| Quem | Os 32 clientes têm fala e despedida próprias; os garçons respondem | A graça é cada um viver o Natal do seu jeito |
| Fé | Dona Teresa, Dalva e Dona Amarela têm uma bênção de Natal cada. Samir e Farid desejam boas festas | Mantém a reciprocidade, sem supor a fé de ninguém |

**Simulado** (modelo simplificado do salão, 10 h por caso, de 60 a 400 clientes/h): cerca de 70% das despedidas e 40% de todos os
balões são de Natal. O total de balões por hora quase não muda (397 → 410 com 240 clientes/h).

## 2026-12-24 — Conversa é com quem está perto

**Problema** (levantado pelo usuário): os personagens conversavam com gente muito distante. O par era sorteado no salão inteiro.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Com quem | Mesma mesa em 80% das vezes, se houver par nela; senão, até 2,5 quadrados, ou 4,5 entre quem tem história em comum | Pedido do usuário. Só a mesma mesa descartado: com pouco movimento, o salão ficaria mudo |
| De longe | 12% das vezes, e só quem começa e fala alto (`loud`): Caíque, Dudu, Renata e Zuleide | O usuário quer a exceção para quem faria isso. Os quatro já são assim em characters.md |
| Despedida | Ao garçom mais próximo, sem limite de distância | Quem vai embora agradece de longe mesmo |
| Garçom | Só puxa assunto parado, e termina a conversa antes de voltar ao posto se ninguém espera um prato | Andando, acabava a frase do outro lado da sala |
| Fila do carro | Conversa entre quem espera, com 4 diálogos só de lá (`at: "curb"`) | O usuário citou a espera pelo carro. Os papos de mesa não fazem sentido na calçada |

**Simulado** (modelo simplificado do salão, 15 h por caso): conversas à distância por hora, contando as despedidas.

| Clientes/h | De longe | Na mesma mesa | Tempo com balão na tela |
|---|---|---|---|
| 120 | 42 → 16 | 55 → 60 | 25% → 24% |
| 240 | 53 → 23 | 110 → 118 | 40% → 39% |
| 400 | 66 → 26 | 159 → 176 | 51% → 50% |

## 2026-12-24 — Mais 6 clientes: Dona Amarela, Célia, Gustavo, Ulisses, Helena e Davi

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Quantos | 6, de 26 para 32 clientes | Cada cliente tem um só favorito do nível 20 em diante, e todo prato precisa de fã: sem gente nova, os próximos pratos altos ficariam sem ninguém. Garçom novo descartado: o limite é 8 |
| Dona Amarela | Brava, evangélica, bordões e ciúme do marido | Pedida pelo usuário, no lugar de um relojoeiro atrasado |
| Amarela e Dalva | Ela não suporta a Dalva por bobagem (a couve, a cara dela), nunca pela fé, e a Dalva responde com cuidado | Mantém a regra de que religião não é motivo de rixa. As bênçãos dela são tantas quanto as da Dona Teresa e da Dalva, e respondidas com o mesmo carinho |
| Marido da Amarela | Exceção na regra da Renata de não fofocar sobre traição | É a própria Amarela quem espalha. O marido não trai: ela é que é ciumenta e desconfiada (esclarecido pelo usuário) |
| Davi | Abrevia palavras e cai no marketing gamer; os outros brincam com isso | Pedido do usuário. As falas não se resumem a isso |
| Gustavo | Boca fechada no desenho | Pedido do usuário: a expressão é a mesma o jogo inteiro |
| Ulisses | Cachecol curto e de uma cor | O comprido e listrado lembrava um personagem de série |

**Arte:** `jobs-clientes-*.mjs` e `process-clientes.mjs` em `asset-drafts/_ferramentas/`; imagens em `v46-clientes`.

## 2026-12-23 — De frente para a câmera, e o silêncio da Renata

Pedidos do usuário.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Onde sentar | Primeiro perto do amigo, depois de frente para a câmera; de costas só quando não há outra | Dá para ver melhor os personagens. Pôr a câmera antes do amigo separaria quem veio junto |
| Renata calada | Se ela sai sem ter dito nada, quem ficou cochicha sobre isso até 1 min depois | O silêncio dela é que é a notícia. O assunto é a bomba que vem, nunca ela |
| Frequência | Um cochicho a cada 25 min, no máximo | Com o salão cheio ela sai calada várias vezes por hora, e a graça se perderia. Simulado: cerca de 1 por hora com 240 clientes/h |
| Balão | Menor, em itálico e um pouco transparente | Parece dito baixinho e continua legível |

## 2026-12-23 — Amigos chegam, sentam e conversam juntos

**Problema** (levantado pelo usuário): amigos se cruzavam sem se notar, e a conversa entre a Dona Teresa e a
Dalva nunca aparecia. O lugar era sorteado, a visita dura poucos segundos e, com as duas no salão, a conversa delas
ainda dependia de dois sorteios e de ninguém mais estar falando.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Quem é amigo | Quem tem uma conversa em comum que não seja rixa | Sai dos diálogos, sem uma lista à parte para manter. Osvaldo e Waldir, "rivais e grandes amigos", ganharam uma conversa de amizade |
| Chegar | 35% de chance de trazer um amigo, se já houver outro cliente servido para entrar | A cena só encena quem o servidor simulou: não inventa cliente |
| Sentar | Mesma mesa, ou a mais próxima | Antes era ao acaso |
| Esperar | Quem já comeu fica até 20 s com o amigo, se sobrar lugar | Sem isso, um saía quando o outro entrava. O pagamento não espera |
| Conversar | Amigos à mesa falam primeiro, uma vez por visita | O papo geral ocupava o único balão do salão |
| Teresa e Dalva | Encontro de 25% para 40%; juntas, a conversa sobre fé sai 60% das vezes (era 25%). O descanso de 25 min fica | Substitui os 25% da decisão de 2026-12-22 |

**Simulado** (100 h de salão por caso, com o código da cena):

| Clientes/h | Conversas entre clientes amigos por hora | Teresa e Dalva falando de fé | Tempo com balão na tela |
|---|---|---|---|
| 120 | 3 → 20 | a cada 9 h → 1 h 35 | 21% → 24% |
| 240 | 5 → 37 | a cada 4 h 20 → 50 min | 28% → 32% |
| 400 | 8 → 60 | a cada 2 h 15 → 40 min | 36% → 42% |

**Limite conhecido:** com 40 clientes/h entra um de cada vez, e os amigos quase não se encontram.

## 2026-12-23 — Farid também é libanês; Farid e Renata mudam de visual

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Origem do Farid | Libanês, como o Samir | Pedido do usuário |
| Visual do Farid | Bonito e grisalho, de barba cheia e blazer, com jeito de professor | Pedido do usuário. A camisa de estrelinhas saiu: o gosto por astronomia não precisa vir estampado |
| Visual da Renata | Cabelo crespo volumoso e rosto aberto | Pedido do usuário. Tranças e olhar de lado davam "cara de cobra"; a fofoca dela é bem-humorada |

## 2026-12-23 — Samir é libanês

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Origem | Libanês, no lugar de só "árabe" | Pedido do usuário: "árabe" era genérico demais |
| Bastidores | É professor de história e ateu. Fica só no [guia](../characters.md), sem explicitar no jogo | Pedido do usuário: ajuda a escrever a voz dele, mas não é assunto. No jogo, segue apresentado como livreiro |

## 2026-12-22 — Até 8 garçons: entram Wesley e Ivo; Malu vira adulta

**Problema** (levantado pelo usuário): depois do nível 15 não entrava mais
garçom, e o salão parava de crescer com metade do jogo pela frente.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Limite | De 6 para 8: o 7º no nível 18, o 8º no 21 | Lugares úteis vão de 42 para 56. Simulado: entrando a cada 1 h, o nível 30 vem cerca de 1 dia antes (8,6 → 7,6); nos outros ritmos, quase igual. Com 10, quase nada muda |
| 7º garçom | Wesley: joga futsal, é fã do Neymar | A primeira ideia, uma juíza de várzea, pareceu forçada ao usuário |
| 8º garçom | Ivo: mágico amador, de pele clara levemente bronzeada | Tom de pele escolhido pelo usuário |
| Malu | De criança cientista para bióloga e professora universitária, com roupa comum | Pedido do usuário: a criança destoava. As conversas dela foram reescritas; chave e pratos favoritos ficaram |
| Arte | Os três em SVG provisório | O Codex segue sem cota (lista na decisão da [arte provisória](arte.md#2026-12-22--arte-provisória-em-svg-enquanto-o-codex-está-sem-cota)) |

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

**Arte:** definitiva desde 2026-12-23 (ver
[Elenco definitivo](arte.md#2026-12-23--elenco-definitivo-uma-imagem-aprovada-antes-das-poses)). Quem vier depois sem arte espera em `catalog/content/cast-awaiting-art.ts`, e um teste
avisa quando os arquivos chegarem.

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
