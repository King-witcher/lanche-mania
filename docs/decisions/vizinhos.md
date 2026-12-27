# Decisões: Vizinhos

[Índice de decisões](../decisions.md). Mais recente no topo.

## 2026-12-27 — Visitar junto, também nos vizinhos do jogo

**Pedido do usuário:** ir com um amigo à lanchonete de alguém e ver que ele está mesmo lá; se possível, ver também os mesmos clientes. E repensar "Compartilhar" e o ícone
de voltar na barra da visita.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Lanchonetes de jogadores | Já era assim | O servidor sempre disse quem está lá |
| Vizinhos do jogo | O servidor passa a guardar quem está lá, como nas outras. **Substitui** "Andar na sala" (só na tela do visitante) de "Vizinhos do jogo no lugar do Claude" | Eram as únicas lanchonetes em que dois amigos não se viam |
| Os mesmos clientes para todos | Não, por enquanto | O servidor só sabe quantos comeram; quem veio, onde sentou e o que disse é sorteado em cada tela. Igualar tudo pede levar a encenação para o servidor. Meio-termo possível: sortear só o personagem pelo número do cliente, igual em todas as telas |
| "Compartilhar" na visita | Sai. No perfil, para a própria lanchonete, continua. **Substitui**, só nisso, [Compartilhar uma lanchonete](#2026-12-24--compartilhar-uma-lanchonete) | Quase ninguém divulga a dos outros, e o endereço da visita, copiado do navegador, já leva à página pública |
| Ícone de voltar | A porta com a seta, que já existia no botão de sair da conta | Mais simples que a casinha, e clicar na porta da sala já volta para casa |

## 2026-12-27 — Mensagens que esperam ser lidas, e quem dorme

**Problema** (levantado pelo usuário): a frase some antes de ser lida, uma nova apaga a longa que veio antes, e ninguém sabe se o outro está mesmo
diante da tela. Substitui, em [O jogador anda e fala na própria lanchonete](#2026-12-24--o-jogador-anda-e-fala-na-própria-lanchonete), a decisão "Fala" (só a última frase, contada por 10 s).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Duas frases seguidas | Empilham, até 3 por pessoa, cada uma com o seu tempo | A anterior sumia sem ser lida, e com duas rápidas a primeira nem chegava |
| Tempo | Pelo número de letras, como antes | Contar sílabas daria quase o mesmo |
| Quando o tempo corre | Só com sinal de alguém na tela e a sala à vista | O navegador não sabe se a pessoa leu. Na dúvida, o balão fica: esperar demais incomoda menos que perder a frase |
| Ausência | "zzz" na hora ao trocar de aba ou fechar o jogo, e depois de 2 minutos sem mexer, tudo igual | Avisa quem fala sem dizer se o outro fechou o jogo ou só saiu de perto. Uma bolinha de "online" descartada por isso |
| Vizinhos do jogo | Também dormem | Se ficassem acordados, revelariam que não são jogadores |
| Personagem sair da lanchonete ao fechar o jogo | Não: fica dormindo, confirmado pelo usuário | A visita voltaria a parecer a uma casa vazia, porque quase nunca os dois jogam ao mesmo tempo, e sair pela porta diria que a pessoa fechou o jogo |
| Quem vê se o outro está acordado | Todos, por enquanto. Ideia do usuário para o futuro: só vizinhos que "se aceitarem"; para os demais, sempre dormindo | Com poucos jogadores, que já se conhecem, ainda não faz falta |
| Quem falou e foi embora | A frase vai junto. Uma lista "Conversas", com o que foi dito na ausência do dono, chegou a ser feita e foi descartada antes de sair | Mostrava ao dono a conversa dos outros, e era um segundo correio, pior que a cartinha: quem falou não escolheu deixar recado |
| Dono dormindo ou fora | O campo de falar sugere deixar uma cartinha e leva junto o que já foi escrito | A cartinha é o recado para quem não está |
| Campo de falar | Fecha ao enviar, sem botão de fechar; enviar é um ícone; as letras que faltam só aparecem perto do limite de 120 | Pedido do usuário |

**A observar:** se 2 minutos é pouco para quem só assiste ao salão.

## 2026-12-27 — Uma folha, uma carta

**Pedido do usuário:** tirar o histórico do papel, que virou um app de chat e perdeu a graça. No máximo, uma referência à carta que está sendo
respondida. Substitui [A conversa na folha da cartinha](#2026-12-24--a-conversa-na-folha-da-cartinha).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Ao ler | Só a carta aberta | O papel é a graça; as recebidas continuam na caixa de correio |
| Ao responder | Papel em branco, com "Reler a carta que chegou" embaixo do nome | Quem esqueceu o que leu não precisa largar a resposta |
| Reler | A mesma folha vira para a carta original; fechar volta à resposta, com o texto guardado | Duas folhas lado a lado não cabem no celular |
| Cartas enviadas | Não aparecem mais em lugar nenhum | Só o histórico as mostrava. A consulta saiu do código; as cartas seguem no banco |

## 2026-12-27 — Presente: só o limite por vizinho

**Pedido do usuário:** diminuir a espera entre presentes, ou tirar o limite geral, já que existe o limite por pessoa.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Limite geral (1 a cada 3 dias) | Sai | Só impedia presentear dois amigos no mesmo dia. 1 por dia foi descartado: ainda atrapalharia no Natal, por exemplo |
| Limite por vizinho | Fica: 1 a cada 7 dias, e 1 pacote fechado por vez | É ele que mantém o presente especial e a caixa de correio de cada um sem acúmulo |
| Contra abuso | Nada novo | Cada presente é pago, e não vale nada para quem dá |

## 2026-12-27 — Presente que não passa batido, e abrir com surpresa

**Pedido do usuário:** melhorar a experiência de receber um presente, com um ícone no canto da tela enquanto houver um fechado.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Ícone no canto | Só com presente fechado, no próprio embrulho, acima do botão de evento. Leva direto ao pacote | O aviso some em segundos, a caixa de correio pode estar fora da vista e o número em "Vizinhos" soma as cartinhas |
| Cartinhas | Não entram no ícone | São frequentes: ele perderia a graça |
| Aviso de chegada | Clicar abre o pacote. Espera o jogador fechar o que estiver aberto | Antes, clicar só fechava o aviso |
| Abrir | Cerca de 1,5 s: treme, confete, a peça e, por último, o recado. Som próprio | A troca seca do embrulho pela peça não parecia um presente |
| Dourado e perolado | Raios atrás da peça e melodia mais longa | Quem ganha percebe que é especial, sem ver o preço |
| Abrir sozinho ao entrar | Descartado | A entrada já pode ter nível, novidades e raspadinha, e escolher a hora faz parte da graça |

## 2026-12-27 — Presentes entre vizinhos

**Pedido do usuário:** poder presentear amigos de vez em quando, divertido e sem nenhum tipo de abuso.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Contra abuso | O presente não vale nada para quem usa duas contas: não se vende, decora como um vaso de 600 moedas e não dá XP nem missão | O cadastro é aberto: não dá para impedir contas falsas, só tirar a vantagem delas |
| O que se dá | Só lembranças, enfeites que não estão na loja | Moedas, Diamantes, poções e temperos passariam valor entre contas. Peças da loja pulariam o nível de quem recebe e poderiam ser revendidas, porque o baú só guarda tipo e quantidade |
| Frequência | 1 a cada 3 dias (saiu, veja "Presente: só o limite por vizinho"), 1 a cada 7 para o mesmo vizinho, 1 pacote fechado por par | Raro o bastante para ser especial. São janelas móveis, como as do apetite |
| Nível | O da peça vale para quem dá, a partir do 5 | Quem recebe não escolheu: ganhar nunca é barrado |
| Níveis do começo | Quatro lembranças até o nível 8: buquê no 6 e rosas no 8 (na proposta, 8 e 12) | Com duas ou três opções, quem presenteia mais de uma pessoa logo repetiria, e a primeira romântica demorava a chegar |
| Preços | De 1.500 a 1 milhão, do nível 5 ao 54. Substitui a primeira proposta, de 1.500 a 15 mil até o 33 | Pedido do usuário: alguns bem mais caros, para mostrar valor. Calibrados pelos preços da loja em cada nível, **sem simulação** |
| Mostrar o valor | Embrulho dourado nas quatro mais caras, sem dizer o preço | Quem ganha percebe que é especial e não se sente devendo |
| Cara de presente | Está na escolha da peça: algo que ninguém compraria para mobiliar uma lanchonete | Borda colorida e laço em todas foram vistos em uma montagem: a borda tiraria o destaque de futuros troféus, e o laço piorava as peças |
| Peças de parede | Nenhuma. O relógio cuco, já desenhado, saiu | Usuário: ficam discretas e parecem presentes piores |
| Clima | Só as rosas e os bombons são românticos, e só eles têm coração | Usuário: também se dá presente para irmão e amigo |
| Urso gigante | 2×2 casas | É o mais caro, e em uma casa não parecia gigante |
| Aviso a quem deu | Fica sabendo quando o pacote é aberto | Diferente da cartinha, que nunca diz se foi lida: ver a reação é parte da graça de dar |

**A observar:** se as lembranças caras saem mesmo, já que não rendem nada, e se 7 dias por vizinho é raro demais em uma casa com poucos jogadores.

## 2026-12-24 — Compartilhar uma lanchonete

**Pedido do usuário:** compartilhar o café de alguém e o link aparecer bonito na conversa.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Para onde o link leva | Página pública, `/cafe/<usuário>` | Quem monta a prévia (WhatsApp, Discord) não tem conta e, na visita, só via a tela de entrar |
| Endereço da visita colado na conversa | Sem conta, leva à página pública | É o que se copia da barra do navegador |
| Imagem | Foto do salão de verdade, montada no servidor com a arte e as medidas da cena | É o que dá vontade de clicar. Cartão só com nome e nível descartado. Tirar foto da cena no navegador descartado: dependeria de o dono abrir o jogo |
| Clientes na foto | Enfeite, sempre os mesmos para a mesma lanchonete | Um salão vazio parece abandonado. Fechada, a foto também sai acesa |
| O que fica público | Nome da lanchonete, do dono e usuário, nível, nota e salão. Moedas, cartas e quem está jogando, não | Basta para a foto, e qualquer um com o link vê |
| Buscadores | Não indexam a página | Quem escolhe para quem mostrar é o jogador |
| Idade da foto | Até uns 10 minutos, sem simular o salão | Muita gente abre o mesmo link de uma vez |

## 2026-12-24 — O dono que não está jogando fica parado

**Pedido do usuário:** o personagem do vizinho não deve se mover sozinho, porque dá a impressão de que ele está jogando agora.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Dono sem o jogo aberto | Aparece parado, sempre no mesmo lugar, perto dos fogões ou das mesas. **Substitui**, em "O dono sempre em casa, a porta que volta e menos passos por clique", ele cuidar da lanchonete andando ("Dono sem o jogo aberto" e "De onde vem") | Personagem de jogador andando quer dizer que há alguém ali. Tirá-lo da sala descartado: a visita voltaria a parecer a uma casa vazia |
| Parou de jogar durante a visita | Fica onde estava | Ir até o lugar de sempre seria andar sozinho |
| Vizinhos do jogo | Também parados | Se só eles andassem, pareceriam estar sempre jogando |

## 2026-12-24 — Vizinhos do jogo chegam por nível, servem comida e misturam coleções

**Pedido do usuário:** mais vizinhos do jogo, que vão chegando em vez de estarem todos lá desde o início; salas que não sejam só de uma
coleção, com disposições diferentes; e poder comer neles.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Quando chegam | Dois desde o início e mais um cada vez que o jogador alcança o nível de um deles. **Substitui** "Quem aparece no mapa" de "Vizinhos do jogo no lugar do Claude" | Sempre há duas metas próximas, e cada chegada é novidade. Por dias descartado: chegaria longe demais do nível de quem joga pouco |
| Quem já chegou | Fica na lista para sempre; no mapa, os 3 últimos | Dá para rever quando quiser sem encher a cidade |
| Aviso | Nos parabéns do nível, como novidade da vizinhança; a prévia do próximo nível não conta | Um cadeado na prévia revelaria que não é um jogador |
| Comer | Pedido normal: mesmo preço, XP e apetite. **Substitui**, só nisso, "O que se faz lá" da mesma decisão | Sentar e não ser atendido era estranho, e o apetite, dividido entre todos, já limita o ganho |
| Dinheiro do pedido | Não vai para ninguém | Não há dono |
| Registro | `neighbor_actions` com `host_id` nulo, só para pedidos | O apetite sai desses registros. Contas falsas só para ter um `host_id` descartadas |
| Sentado de verdade | Só a tela confere | O servidor não sabe onde o visitante está ali, e pedir em pé não dá vantagem |
| Tamanho da sala | O de quando o estilo libera, com no máximo uma ampliação a mais. A Varanda Azul, a primeira, é de nível 7 e 12×12, só com peças até esse nível | Pedido do usuário: quem está começando precisa conseguir imitar a primeira. Em 14×14 e nível 11, não conseguiria |
| Salas | Umas fiéis a uma coleção (Retrô, Industrial e Moderna por pedido do usuário), outras misturando, sem cota; cozinha, mesas e caminhos mudam de uma para outra | Mostra que combinar também fica bonito |

## 2026-12-24 — O dono sempre em casa, a porta que volta e menos passos por clique

**Pedido do usuário:** ver o vizinho no restaurante dele ao visitá-lo; clique de ação não mover o personagem o tempo todo; clicar na porta, na
visita, volta para casa; e clicar em uma cadeira só para sentar não abrir um cartão na frente.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Dono sem o jogo aberto | O personagem dele aparece e cuida da lanchonete. **Substitui**, em "O jogador anda e fala na própria lanchonete", ver o dono só quando ele está jogando | Quase nunca os dois jogam ao mesmo tempo, e a visita parecia a uma casa vazia |
| De onde vem | Do relógio e da sala (`owner-stroll.ts`), como a sujeira; nada é gravado | Todos veem o mesmo sem custo no servidor. Mostrar parado descartado: parece um boneco |
| Quando não aparece | Lanchonete fechada, ou ele visitando outra | Fechada é a casa vazia; ninguém está em dois lugares |
| Vizinhos do jogo | Iguais aos jogadores | Uma sala sem dono revelaria que ali não mora um jogador |
| Porta na visita | Volta para casa, até fechada, com "Voltar para casa" no mouse; o botão "Voltar" continua | É por onde se sai. Comendo, espera terminar, como o botão |
| Clicar para olhar, na visita | Mostra o que é, sem andar até lá. Limpar e pedir continuam indo até o lugar | Só anda quem vai fazer algo |
| Fechar um cartão clicando no chão | Só fecha; o clique seguinte anda | Era o que mais movia o personagem sem querer, em casa e na visita |
| Cadeira livre em casa | Clicar só senta. Clicar de novo nela, ou em uma que não dá para sentar, abre o cartão. **Substitui** "Cadeira" da mesma decisão | Quem quer sentar não quer ler. No toque, o segundo clique ainda leva a "Editar móvel" |
| Atributos dos móveis | Em uma tooltip curta com o mouse em cima, como fogão e balcão. O cartão completo fica no clique | Só no botão direito, ninguém descobriria. Um X no cartão descartado: ainda seria um clique a mais para quem só quer sentar |
| "Editar móvel" | Entra também no menu do botão direito, e fica no cartão | Era o único caminho para a edição (trocar a cor, desfazer); no toque não há botão direito |

## 2026-12-24 — Vizinhos do jogo no lugar do Claude

**Pedido do usuário:** apagar o bot Claude, que não é mais necessário, e ter lanchonetes elegantes e de nível alto para o jogador se
inspirar, sem que a comida acabe e a nota caia. Devem parecer jogadores de verdade, com nome de gente, em pontos distantes e
espalhados da cidade, e nem todas no mapa. Os vizinhos reais também se espalham, para não tomar todos os prédios de uma rua.
**Substitui** "Claude, o vizinho que joga sozinho", de 2026-12-22.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Onde vivem | No catálogo, sem conta nem linhas no banco | Comida e nota deixam de ser problema: nada é simulado. Contas falsas com comida infinita descartadas: salão, cartas, avaliações e lista precisariam de exceções |
| Como aparecem | Como um jogador: nome de gente e avatar, sem selo de "modelo" | Pedido do usuário: ver a casa de alguém dá mais vontade de montar a sua. Personagens do elenco como donos descartados pelo mesmo motivo |
| O que se faz lá | Andar, sentar, falar e ver o que é cada peça | Sujeira e avaliação têm limite por vizinho: cada casa nova seria moedas e XP de graça. Pedir comida, que divide o apetite, pode entrar depois |
| Endereço | Fixo, nas pontas da cidade, fora dos 8 lotes dos jogadores | Uma casa nunca muda de lugar nem tira o de alguém |
| Lotes dos jogadores | Os 8 em volta da lanchonete, nunca lado a lado: 6 no lugar de prédios, 2 em gramados. **Substitui**, só nisso, os dois quarteirões de "Vizinhos na cidade, com favoritos e terreno reservado" | Todos na mesma rua tomavam os prédios dela. A praça em frente fica livre, a pedido do usuário |
| Árvores | Somem as que cobririam um café | A fachada é o que se clica |
| Quem aparece no mapa | 3 de cada vez: os próximos em nível e, faltando, os últimos já passados | O alvo é sempre o próximo passo. Todas fixas descartado: a cidade ficaria cheia de metas distantes |
| O que a sala tem | Só o que se libera até o nível do dono; um teste confere | Inspiração que não dá para copiar frustra |
| Andar na sala | Só na tela do visitante, com as mesmas regras de caminho | Não há dono para ver, e o servidor não tem onde guardar |
| `users.is_bot` | A coluna fica, sem uso | Tirá-la quebraria o cadastro na versão ainda no ar durante o deploy |

## 2026-12-24 — Falar na lanchonete dos outros a partir do nível 5

**Pedido do usuário:** o mesmo nível das cartinhas para falar na lanchonete dos outros. Sem isso, uma conta recém-criada ainda podia
visitar alguém e perturbar pelo balão. Muda "O jogador anda e fala na própria lanchonete" só no nível para falar nas visitas.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Nível | O mesmo número das cartinhas, uma constante só (`NEIGHBOR_TALK_LEVEL`) | São a mesma conquista: conversar com os vizinhos. Conta como uma novidade só do nível 5 |
| Na própria lanchonete | Continua a partir do nível 2, até com visita | Quem ouve escolheu estar ali |
| Vizinhos do jogo | Também esperam o nível 5, embora ninguém ouça | Uma regra diferente revelaria que ali não mora um jogador |
| Antes do nível | O clique no personagem diz em que nível libera; o Enter não abre o campo | Um campo que sempre recusa a frase frustra |

## 2026-12-24 — Cartinhas a partir do nível 5

**Pedido do usuário:** liberar as cartinhas só a partir de certo nível, não muito alto: afasta bots e contas criadas para perturbar alguém, e dá
gosto de conquistar.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Nível | 5 | A simulação chega lá em uns 71 min: pouco para quem joga, muito para quem só quer incomodar. É também um dos níveis com menos novidades (3). O 3 (16 min) descartado: barato demais para uma conta descartável |
| O que trava | Só escrever e responder. Receber e ler segue como antes | O abuso vem de quem manda. Trancar a caixa esconderia cartas já recebidas, e ganhar uma dá vontade de chegar ao nível |
| Onde vale | No servidor, nas duas formas de enviar; a tela só mostra o cadeado e o nível | Esconder o botão não segura um bot |
| Quem já escrevia abaixo do 5 | Espera chegar lá; as cartas enviadas continuam entregues | Uma regra só para todos |

## 2026-12-24 — A conversa na folha da cartinha

**Substituída** por [Uma folha, uma carta](#2026-12-27--uma-folha-uma-carta).

**Pedido do usuário:** ao responder, ver a conversa ou pelo menos a carta que está sendo respondida. A forma ficou em aberto.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Ao responder | A carta respondida fica em cima do papel em branco; rolando, as outras trocadas com a pessoa | Lê-se em cima e escreve-se embaixo. Duas folhas lado a lado descartadas: não cabem no celular |
| Ao ler | As outras cartas embaixo da que foi aberta | Mostra se já houve resposta, e do que a pessoa está falando |
| Ordem | Sempre a carta em questão primeiro e, depois, da mais recente para a mais antiga | Uma regra só, e a que interessa nunca exige rolar |
| O que é a conversa | Tudo que os dois trocaram, sem ligar cada resposta a uma carta | Dispensa migração e funciona para quem escreve sem clicar em "Responder" |
| Carta não aberta | Fica fora da conversa | Abrir o envelope é o que revela a carta |
| Leitura | Quem mandou não vê se foi lida | A mesma razão da caixa sempre fechada na visita: não gerar cobrança |
| Tela de bate-papo, uma linha por vizinho | Descartada | Perde o envelope e o papel de carta, que são a graça |

## 2026-12-24 — O jogador anda e fala na própria lanchonete

**Pedido do usuário:** andar pelo próprio restaurante; falar com um balão sobre a cabeça, como os personagens; um destaque diferente no nome de
quem é jogador, para não confundir com cliente; e pode haver um jogador e um cliente com o mesmo corpo.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Presença do dono | A mesma linha de `social.visits`, com ele próprio como anfitrião | Uma regra só de andar, e o visitante passa a ver o dono. Andar só na tela do dono descartado: ninguém mais o veria |
| Lanchonete fechada | O dono entra e anda, e a luz continua apagada | A casa é dele. Acender por causa dele acabaria com o visual de fechada |
| Cadeira | Clicar em uma livre senta, e o cartão do móvel abre como antes | Dá para sentar com a visita. Em uma ocupada, só o cartão: o dono não tira o lugar de cliente |
| Cozinhar | Não exige andar até o fogão | O clique rápido é o ritmo do jogo |
| Como falar | Clicar no próprio personagem, ou Enter; com o mouse em cima, aparece "Falar" | Pedido do usuário. Um botão "Falar" fixo descartado: poluía a tela. Fogão, balcão e o que estiver na frente do personagem ganham o clique, para não atrapalhar quem cozinha |
| Fala | Só a última frase, guardada na linha da visita e contada por 10 s | É conversa, não registro. Histórico descartado: para recado há as cartinhas |
| Tamanho | 120 letras | Cabe em um balão que se lê de relance |
| Nome do jogador | Plaquinha escura sob os pés, sem bico; dourada para o próprio jogador | O nome em papel branco sobre a cabeça parecia um balão de fala |
| Personagem repetido | Permitido. **Substitui** "Personagem repetido" de 2026-12-23 | Pedido do usuário. A plaquinha já diz quem é quem |

**Custo aceito:** com o jogo aberto e ninguém visitando, a tela agora renova a presença a cada poucos segundos, o que grava uma linha.

## 2026-12-24 — Cartinhas na caixa de correio

**Pedido do usuário:** mandar mensagens a outro jogador, só para o dono ler: uma cartinha em algum lugar da sala ou uma caixa de correio,
com um papel de carta no fundo do modal. O desenho ficou em aberto.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Onde aparece | Caixa de correio na calçada, no fim da parede da porta | Tem lugar fixo e não disputa espaço com os móveis. Descartado: carta solta no chão da sala, que atrapalha a edição, se confunde com a sujeira e some atrás de um móvel |
| De onde se escreve | Da caixa, na visita, ou do painel "Vizinhos" | Responder não pode exigir uma visita. Por isso também não exige andar até lá nem lanchonete aberta, ao contrário das outras ações |
| Quem vê | Só o dono; o visitante vê a caixa sempre fechada | Pedido do usuário. Saber que o vizinho tem carta sem ler geraria cobrança |
| Prêmio | Nenhum | Com moedas ou XP, virariam cartas vazias para cumprir tabela |
| Limite | 280 letras; 5 cartas sem ler por remetente em cada caixa | Cabe no papel. O limite evita encher a caixa de alguém e se resolve sozinho quando a pessoa lê |
| Abuso | 50 cartas por remetente em 24 h móveis, somando todos os vizinhos | Pedido do usuário. Folgado de propósito, para não cortar uma conversa boa |
| Claude | Lê, mas não responde | Sem ler, a caixa dele encheria com 5 cartas para sempre. Resposta pronta pareceria falsa |

**Fora por enquanto:** jogar carta fora e anexar presente. As cartas enviadas não aparecem para quem mandou
([Uma folha, uma carta](#2026-12-27--uma-folha-uma-carta)).

## 2026-12-24 — Sujeira para limpar, e a visita que vale a pena

**Problema** (levantado pelo usuário): quase ninguém consegue ajudar, porque só dava para limpar fogão com prato estragado. No banco local,
nenhuma vez. E falta o que fazer enquanto a comida não fica pronta. O XP também tinha parado no tempo: um dia inteiro de apetite e ajudas
valia 17 min de salão cheio no nível 2, mas 5 no 10 e 2 no 30.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| O que limpar | Sujeira no chão e louça nas mesas: uma a cada 10 min, até 8 | Sempre há o que fazer ao chegar. Ligar ao número de clientes descartado: lanchonete vazia não teria nenhuma |
| Onde guardar | Em lugar nenhum: sai do relógio, do dono e da sala (`social/domain/messes.ts`). Só as limpas são gravadas | A visita continua sem gravar nada, e todos veem as mesmas. Descartado: uma tabela que alguém precisa encher |
| Quem vê | Só os visitantes | Não vira tarefa do dono, nem castigo por ficar fora. Descartado: sujeira que derruba a nota |
| O que o dono ganha | Cada uma vale 5 clientes satisfeitos na reputação | Ajudar tem de ajudar alguém. As 8 valem quase uma avaliação |
| XP | Em passos de `5 × nível`: sujeira 1, fogão 2, porção 2 (dono 1), 5 estrelas 3. Substitui o XP fixo de 10 e 20 | Acompanha o XP dos pratos e o tamanho do salão. O visitante ganha mais que o dono porque foi até lá, esperou e pagou |
| 5 estrelas | Passam a dar XP | Pedido do usuário |
| Ajudas | 12 por vizinho a cada 4 h, fogão e sujeira juntos (eram 3 a cada 24 h) | Cabem as 8 sujeiras e mais algumas. Um limite só é fácil de entender |
| Apetite | `5 + nível ÷ 4` a cada 4 h (era `5 + nível` a cada 24 h) | A espera pelos fogões acontece várias vezes por dia; o apetite precisa voltar junto |
| Avaliação | Segue 1 por vizinho a cada 24 h | Vale 50 clientes: mais vezes, substituiria servir bem |
| Moedas da sujeira | Metade do fogão | São moedas novas e há muito mais sujeira que fogão estragado |

**Conta:** uma volta completa em um vizinho (8 sujeiras, todo o apetite e as estrelas), em minutos de salão cheio (4 garçons no nível 10 etc., nota 5,
sem decoração, com os 5 pratos mais novos):

| Nível | XP da volta | Minutos de salão | Parte do nível |
|---|---|---|---|
| 3 | 315 | 19 | 56% |
| 5 | 575 | 33 | 36% |
| 10 | 1.250 | 32 | 9% |
| 20 | 3.100 | 27 | 4% |
| 30 | 5.250 | 27 | 2% |

**Custo aceito:** quem voltar a cada 4 h, quatro vezes por dia, e gastar tudo em três vizinhos faz 13 mil XP no nível 12, pouco mais de
meio nível por dia. É jogo de verdade, com uns 45 min andando e limpando, e 12 h de salão cheio rendem três vezes isso. No nível 2 e no 3, uma volta adianta meio nível:
são os níveis que já passam rápido.

## 2026-12-23 — Comer à mesa, com garçom, e avaliar o vizinho

**Pedido do usuário:** sentar e ser atendido em vez de buscar no balcão; cardápio ao sentar; clicar no balcão faz tudo
sozinho; dar avaliação positiva de tempos em tempos; ver XP e decoração do vizinho, numa tela parecida com a própria.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Pedido | Exige estar sentado (`ensureSeated`). **Substitui**, só para o pedido, a casa ao lado do balcão de "Visita andando, e o dono vê" | Pedido do usuário. Ajudar continua exigindo ficar ao lado do fogão |
| Quantidade | Sempre 1 porção por pedido, no cardápio em cards e no clique no balcão, com o preço à vista | Pedido do usuário: um menu em que clicar já pede. Escolher quantas porções descartado: mais um passo antes de comer |
| Garçom | Só na cena; moedas, XP e porções mudam na hora do pedido | O servidor não depende de animação. O pedido recente vai na presença, tirado de `neighbor_actions`, e cada tela encena |
| Levantar | Só depois de comer, inclusive para pedir outro prato, "Voltar" e "Vizinhos". Quem segura é a tela do visitante (`useMeal`) | Pedido do usuário. O servidor não recusa a saída: o tempo do garçom só existe na cena, e a venda já valeu. Fechar a página ou a lanchonete fechar tira da mesa |
| Lugar ocupado por cliente | Vai para o livre mais perto; sem nenhum, o cliente cede (o que ele pagou conta) | Clientes são só da cena e diferem em cada tela: o servidor não sabe onde estão |
| Avaliação | Só 5 estrelas, 1 por vizinho a cada 24 h, vale 50 clientes satisfeitos | Dá para notar (3,0 vira 3,3) sem substituir servir bem. Nota ruim descartada: briga em jogo de casa |
| Topo da visita | Foto e barra de XP do dono como na própria tela; moedas, apetite e ajudas do visitante à direita, com ícones | Pedido do usuário: sem o quadro de madeira |
| Barra de baixo | Só "Voltar" e "Vizinhos"; o texto de instruções virou tooltip em cada móvel | Pedido do usuário |

## 2026-12-23 — A porta da lanchonete fechada não abre para o visitante

**Pedido do usuário:** com a lanchonete do vizinho fechada, dá para chegar na porta, mas não abri-la.

**Decisão:** o visitante espera na calçada em frente à porta (`doorstepCell`, duas casas para fora), fora do
alcance que abre a folha. Ela só abre quando ele entra ou sai.

**Alternativa descartada:** esperar colado na porta fechada. A parede esconderia o avatar inteiro, e nem ele nem o dono o veriam.

## 2026-12-23 — Visita andando, e o dono vê

**Pedido do usuário:** andar pelo restaurante do vizinho. Toda ação exige andar até lá, o dono vê o
visitante andando de verdade, e com a lanchonete fechada ele fica na porta, sem fazer nada.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Quem decide o caminho | O servidor calcula e guarda o caminho e a hora em que começou (`social.visits`); a posição em qualquer instante sai dessa conta | Uma gravação por caminhada, e todos veem o mesmo. Descartado: o navegador mandar cada passo (muito tráfego, e daria para mentir) |
| Ação | Pedir e ajudar exigem ter chegado a uma casa ao lado do móvel (`ensureBeside`) | Vale também para quem chama o servidor sem a tela |
| Tempo real | Perguntas curtas a `/play/presence`: 1 s na visita e com visitas em casa, 3 s sem ninguém | Funciona igual em casa e na Vercel com Supabase. Descartado: WebSocket ou SSE, que pedem um servidor sempre ligado ou uma conexão presa por jogador |
| Rota HTTP | Não é server action | O Next roda as server actions uma por vez: a pergunta de cada segundo seguraria as ações do jogador |
| Resposta ao clique | O avatar só anda quando o servidor responde | Sem previsão não há caminho a desfazer; na rede local a espera não se nota |
| Fechada | Fica na porta e não faz nada | Pedido do usuário. **Substitui** a regra de 2026-12-22 (Fechar a lanchonete) que deixava ajudar nos fogões |
| Personagem repetido | O avatar de quem está presente não aparece como cliente | Ninguém está em dois lugares ao mesmo tempo |

**Custo aceito:** o dono vê o visitante com até 1 s de atraso (3 s na chegada); o avatar apressa o passo para alcançar.

## 2026-12-23 — Lanchonete, jogador e usuário têm nomes separados

**Pedido do usuário:** dar à lanchonete o nome que quiser, diferente do usuário; e o jogador também tem o
seu nome e um avatar.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Usuário | Continua só para entrar e no endereço da visita | Mudar quebraria o login e os links |
| Nome da lanchonete | Livre, até 30 caracteres, pode repetir | Jogo caseiro: o nome do dono aparece junto |
| Sem nome | "Lanchonete de <jogador>", sem gravar | Acompanha o nome do jogador se ele mudar |
| Avatar | Qualquer personagem que não seja garçom | Pedido do usuário. Garçons ficariam confusos: trabalham na sala visitada |
| Nunca escolheu | Um personagem fixo, tirado do id | Contas antigas não precisam escolher antes de visitar |

## 2026-12-22 — Claude, o vizinho que joga sozinho

**Pedido do usuário:** um vizinho com lanchonete própria que jogue sozinho, da forma mais
otimizada possível. Pode ser um algoritmo determinístico.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Como decide | Função pura do `GameSnapshot` para a próxima ação (`play/application/bot/`) | Testável e reproduzível. Descartado: um modelo de linguagem a cada jogada (custo e latência, sem jogar melhor) |
| Regras | Usa os mesmos casos de uso e a mesma transação dos jogadores | Não tem como trapacear, e regra nova vale para ele também |
| Quando joga | Um turno a cada 30 s, dentro do servidor (`src/instrumentation.ts`); `BOT_PLAYER=off` desliga | É o único relógio do servidor. Descartado: um processo à parte, mais uma coisa para lembrar de ligar |
| Servidor desligado | Ele não joga, e a lanchonete segue como a de quem saiu | Mesma condição de todos. Descartado: refazer as jogadas perdidas ao ligar |
| Cardápio | Mistura o prato que mais vale por cliente com o mais rápido que evita balcão vazio | É o ótimo com dois limites (fogões e clientes). 1 XP vale 8 moedas na conta |
| Compras | A que se paga primeiro, pelo que acrescenta por hora | Lugares, garçons, decoração e fogões na mesma régua |
| Visitar vizinhos | Não visita | Renderia até 35 XP por dia, contra milhares do salão, e tiraria comida e o resumo de ausência de quem joga |
| Conta | `identity.users.is_bot`, sem senha | Ninguém entra como ele, e ele nunca assume a conta de uma pessoa com o mesmo nome |

**Simulado** (jogo real em outro banco, um turno a cada 2 min, servidor sempre ligado): nível 10
em 13 h, nível 20 em 2,7 dias e nível 30 em 6,0 dias. O mínimo teórico, com o salão máximo de cada
nível sempre cheio, é 5,8 dias. Desligando 9 h por noite, chega ao nível 20 em 4 dias.

**Custo aceito:** ele passa rápido de quem joga algumas vezes por dia, e a sala é eficiente, não
bonita: dezenas de fogões e vasos iguais.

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
