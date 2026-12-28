# Decisões: Interface

[Índice de decisões](../decisions.md). Mais recente no topo.

## 2026-12-28 — Fogão vazio com contorno, no lugar do "+"

**Problema** (levantado pelo usuário): o "+" ficava sobre todo fogão vazio, até na casa do vizinho, onde quem visita não cozinha.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Fogão vazio | Contorno verde, sem nada em cima. Com o mouse, o contorno claro de sempre | Uma fila de "+" poluía a cozinha. Sem marca nenhuma descartado: nada diria que dá para cozinhar ali |
| Pronto, cozinhando e estragado | Continuam só com a bolha do prato | Contorno em todos foi testado: com fogões encostados, um cobre o do outro e as cores viram listras. A bolha ainda diz qual é o prato |
| Na visita | Fogão vazio sem marca. "Limpar" continua no estragado | Só se destaca o que dá para fazer ali |
| Na edição | Sem contorno | Ali o destaque é o do móvel escolhido |

## 2026-12-28 — Cada canto do HUD responde a uma pergunta

**Pedido do usuário:** uma revisão geral do HUD, sem encher a tela de atalhos. O perfil tinha virado o lugar de tudo, e a barra guardava um botão que quase não se usa.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Regra | Em cima, à esquerda, como a casa vai; na barra, o que se faz todo dia; nos cantos de baixo, o que espera agora e depois some; no avatar, o jogador e o jogo | Botão novo só entra se couber em uma delas |
| Barra | Cardápio, Despensa, Loja, Decorar, Missões e Vizinhos. Seis é o que cabe no celular em pé | "Cardápio" e "Despensa" já quase se encostam |
| Equipe | Sai da barra e vai para [Melhorias, na loja](decoracao.md#2026-12-28--melhorias-na-loja-e-o-baú-em-decorar) | São 8 garçons ao todo, o último no nível 39 |
| Decorar | Entra na barra e abre a edição, com Loja e Baú. **Substitui** "Editar" em [Cardápio na barra, no lugar de Editar](#2026-12-22--cardápio-na-barra-no-lugar-de-editar) | Hoje há coleções, presentes e troféus no baú, e só se chegava à edição clicando em um móvel. Um botão só para o Baú descartado: decorar é mover, comprar e tirar do baú |
| Avatar | Abre um menu curto: Editar (perfil), Compartilhar, Novidades, Música, Efeitos e Sair da conta. **Substitui** o que [Topo sem molduras](#2026-12-23--topo-sem-molduras-tela-cheia-e-menos-texto-na-loja) e [As novidades das versões anteriores](#2026-12-27--as-novidades-das-versões-anteriores) dizem do perfil | "Novidades" no meio do formulário também perdia o que não foi salvo. Uma engrenagem à parte descartada: dois botões para coisas raras |
| Som | Vai para esse menu; na visita, continua no topo. **Substitui** o som em [Clientes/h sai do topo](#2026-12-27--clientesh-sai-do-topo-e-vai-para-o-card-da-nota). Tela cheia fica à mão | Desligar a música continua a dois toques |
| Raspadinha | No canto só enquanto a do dia espera; depois, em Missões | Raspada, o botão passava o dia sem nada a oferecer |
| Conta e senha | Fora por enquanto. Quando existir, uma linha própria no menu | Perfil é o que os vizinhos veem; conta é só do jogador |
| Cartão da missão | Começa recolhido também no celular deitado | Aberto, cobria a barra |

## 2026-12-27 — As novidades das versões anteriores

**Problema** (levantado pelo usuário): às vezes saem várias versões no mesmo dia, e quem joga pode não acompanhar tudo. Um popup
depois do outro sobrecarregaria.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Janela | Uma só, com a versão mais nova. O botão "Versões anteriores" troca o conteúdo pela lista de títulos e dias, e tocar em uma abre só ela | Pedido do usuário: não poluir. Descartados: tudo aberto, uma linha por versão embaixo da mais nova (a lista só cresce) e janela sobre janela |
| Quem perdeu mais de uma | O botão diz "Você perdeu mais 3 versões", e elas têm o selo "Nova" na lista | Sem o aviso, a pessoa clicaria em "Continuar" sem saber que houve mais |
| No perfil | "Novidades" abre a mesma janela, sem o aviso. Antes, só a última versão | Quem fechou sem ler não tinha como voltar |
| Antes das notas | Quatro versões escritas depois, de 21 e 22/12, com números de 0 para trás (`early-releases.ts`) | O registro de decisões daqueles dias permite contar o principal. Com número até 0, ninguém as recebe como novidade |
| Notas antigas | Ficam como foram escritas, mesmo que a regra já tenha mudado | É histórico, e o dia está em cada versão |

Quem vê o quê ao entrar continua como em [Notas de versão em um modal](#2026-12-23--notas-de-versão-em-um-modal-ao-abrir-o-jogo).

## 2026-12-27 — Clientes/h sai do topo e vai para o card da nota

**Problema** (levantado pelo usuário): com o relógio, o topo tinha 9 coisas e começava a ficar poluído.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Clientes/h | Dentro do card da nota, logo abaixo dela, com tudo o que o faz subir | Muda devagar e quase nunca pede uma ação. "0/h" com o balcão vazio, o relógio já mostra em vermelho |
| Estrelas | Ficam, as cinco | O usuário gosta delas, e resumem como vai a casa |
| Ordem | Nível e XP, moedas, Diamantes, nota, relógio | Do que é do jogador ao que é da casa. O relógio no fim: o texto dele muda de tamanho e empurraria os outros |
| Som e tela cheia | Ficam como estão | Juntar em um botão de ajustes descartado pelo usuário: tela cheia é natural de ter à mão, e o som espera a revisão da tela inteira |

**Custo aceito:** quem gosta de ver o número subir ao decorar precisa abrir o card.

## 2026-12-27 — A despedida: tudo no fogo, pode descansar

**Problema** (de uma jogadora entre os níveis 7 e 10): "muito rápido fica sem nada para fazer". O jogo é de paciência: cozinhar, sair e voltar (usuário). Faltava ele
dizer que está tudo certo e quando voltar.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Quando | Ao ocupar o último fogão, com o próximo prato a 15 min ou mais | Com um prato rápido quase pronto, o jogador ainda está cozinhando. Não espera as missões acabarem: a jogadora ainda estava nelas |
| Forma | Janela no centro, também no celular | Um cartão sobre a barra, que fechava sozinho, foi testado e ficou discreto demais (usuário) |
| Ao abrir o jogo | Não aparece | É resposta a encher a cozinha. Ao abrir já há outras janelas, e o relógio diz o mesmo |
| Repetir | No máximo uma por hora | Quem fica e continua cozinhando já ouviu |
| Na fila | A última das que abrem sozinhas | O resto traz algo a ver ou a ganhar |
| Limite de janelas ao abrir o jogo | Não há: todas aparecem, uma de cada vez | Uma só por abertura, com o resto em avisos, descartado pelo usuário |
| Mecânica para prender na tela | Não | Iria contra a paciência, que é a ideia do jogo |

## 2026-12-27 — Relógio da cozinha no topo

**Pedido do usuário:** faltava ver quando o próximo prato fica pronto, quando a comida acaba e quando estraga. Dois desses tempos ficavam no fim do card de clientes/h, e o prazo, só com o
mouse em cada fogão: no celular, tocar em um prato pronto já serve. Substitui os dois tempos de [Card de clientes/h com dois tempos](#2026-12-23--card-de-clientesh-com-dois-tempos-sem-dicas).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| No botão | Quanto falta para o próximo prato, em minutos inteiros | É a próxima vez que o jogo precisa do jogador. Com segundos, o topo não pararia quieto |
| No cartão | Três horários, os mesmos da despedida | Hora do relógio diz quando voltar sem fazer conta |
| Vermelho | Balcões vazios, prato estragado ou sem balcão, ou menos de 2 h para estragar | Só quando algo se perde: prato pronto com folga não apressa ninguém |
| Nível 1 | Sem relógio | O cartão da missão já conta o tempo |

## 2026-12-27 — Ações do móvel em ícones, e um menu mais curto

**Pedido do usuário:** botão só com texto obriga a ler um por um, e o menu do botão direito tinha opções demais.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Forma | Ícones lado a lado com o nome embaixo, no menu do botão direito e nos cartões do balcão e do móvel. No painel do fogão, também. Nos botões da edição, o ícone vai antes do texto | Acha-se pelo desenho e pelo lugar. Ícone sem nome descartado: girar e trocar se confundem para quem está começando |
| Ordem das ações do móvel | Primeiro o que melhora (evoluir, trocar), depois o lugar (editar, ou mover, girar e guardar), e por último o que destrói (jogar fora, vender) | O lugar se decora, e o clique sem querer não cai no que não volta |
| Ordem nas barras e janelas | Sair ou cancelar vem antes, e o botão principal fica por último: também ao posicionar, ao provar e na cartinha, onde estava ao contrário | Era assim nas outras janelas |
| Sem ícone | Confirmações de dois botões, "Desfazer", "Concluir", "Salvar" e "Cancelar" | São poucos e se leem de uma vez; ícone em tudo deixa de destacar |
| Sai do menu | Escolher receita, ver o prato, servir, limpar e temperar. **Substitui** "o que ele faz agora" em [Botão direito abre o menu do móvel](#2026-12-23--botão-direito-abre-o-menu-do-móvel-e-o-balão-do-fogão-encolhe) | O clique normal já faz isso |
| "Editar móvel" | Sai do menu e fica no cartão do clique e nos painéis do fogão. **Substitui** a linha dele em [O dono sempre em casa](vizinhos.md#2026-12-24--o-dono-sempre-em-casa-a-porta-que-volta-e-menos-passos-por-clique) | Mover, girar, guardar e vender já estão ali, sem entrar na edição |
| Desenhos | Novos para evoluir (uma chama com a seta), trocar, mover, girar, jogar fora e editar. Guardar é o baú, e vender, a moeda | Pedido do usuário: aproveitar o que já existe. As setas verdes para evoluir, primeira versão, descartadas: já são o boost de XP |

## 2026-12-27 — Etiqueta no lugar da madeira, e cartões de clique curtos

**Pedido do usuário:** nem tudo precisa de borda de madeira, e o cartão de um móvel tinha texto demais.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Mouse em cima | Etiqueta escura, como a do nome dos jogadores. Madeira só com tabela de números (balcão com comida, peça de um vizinho do jogo) ou botões | Tapa menos a sala |
| Nome dos móveis | Continua para todos | Serve para achar a peça na loja (usuário). Só o contorno, sem nome, descartado: em uma etiqueta pequena o nome não atrapalha |
| Lugares da mesa e peça simples | Só no clique. **Substitui** "Atributos dos móveis" em [vizinhos](vizinhos.md) | A etiqueta diz o que é; o resto é para quem quer mexer |
| Cartão do clique | "+10" com o ícone, "4 lugares", "Vazio". Frase só para problema, limite, peça que não conta, prazo de evento e conjunto | Regra explicada em cada móvel ninguém lê; a cadeira errada já avisa sozinha |

## 2026-12-27 — Com o mouse em cima de alguém, só o nome da pessoa

**Pedido do usuário:** a tooltip da cadeira tapava quem estava sentado, e dizia mais do que precisava.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Pessoa na frente de um móvel, ou sentada nele | O móvel não mostra tooltip. Fogão e balcão mostram | Quem está ali é o que se quer ver. Garçom passa toda hora pelo balcão, e os números piscariam |
| Cadeira | Só avisa quando não conta como lugar | Contar é o normal |
| "Botão direito: mais opções" | Sai de todas as tooltips. **Substitui** o lembrete em [Botão direito abre o menu do móvel](#2026-12-23--botão-direito-abre-o-menu-do-móvel-e-o-balão-do-fogão-encolhe) | Repetia a mesma frase em cada móvel, e tudo o que está no menu tem caminho pelo clique |

## 2026-12-26 — Servir passando o dedo pelos fogões

**Problema** (levantado pelo usuário): com 12 fogões, servir pedia clique demais, e um clique dado antes da resposta se perdia. Substitui, para servir e limpar, o
"as ações da cozinha continuam esperando" de [Editor de layout por manipulação direta](decoracao.md#2026-12-22--editor-de-layout-por-manipulação-direta).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Gesto | Apertar em um fogão pronto e arrastar pelos outros serve todos; estragado, limpa. Vale desde o começo e não custa nada | O usuário testou e gostou. Não muda o equilíbrio: a renda depende de fogões, lugares e cardápio |
| Resposta | O prato pula para o balcão e o som sobe uma nota a cada um seguido; no Android, vibra de leve | É o que faz o gesto dar vontade de repetir |
| Câmera | Só o arrasto que começa em um fogão a esvaziar serve | No celular, arrastar é também mover a câmera |
| Contar ao jogador | Na dica da missão do terceiro fogão e em uma nota da versão, exceção à regra de que melhoria de controle não vira nota | Ninguém descobriria o gesto sozinho |
| Cobrar moedas para servir tudo | Não | Quem tem pouca moeda voltaria a clicar um por um para economizar |
| Sineta ou carrinho que serve tudo | Não | Com o gesto, ficam sem propósito (usuário) |
| Fogão nível 3 que serve sozinho, ou ajudante de cozinha | Não por ora | Na simulação não facilitava demais, mas o gesto já resolve o cansaço, e servir continua sendo do jogador |

## 2026-12-25 — O Cardápio fica aberto para encher a cozinha

**Pedido do usuário:** com vários fogões livres, reabrir o Cardápio a cada prato cansava. Substitui, só para escolher prato, o
"as ações da cozinha continuam esperando" de [Editor de layout por manipulação direta](decoracao.md#2026-12-22--editor-de-layout-por-manipulação-direta).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Depois de escolher | Continua aberto, e o próximo prato vai para o fogão livre de maior nível | Pedido do usuário |
| Aberto por um fogão | Ele recebe o primeiro prato; os outros vão para os melhores livres | Quem clicou nele quis aquele. Mandar também o primeiro para o melhor descartado: outro fogão acenderia |
| Quando fecha | Sozinho, depois do último fogão livre; no tutorial, depois de cada prato | Repor um fogão só continua sendo um clique. Nunca fechar sozinho descartado: sem fogão livre não há o que comprar. No tutorial, há o que ver na sala |
| Fogões livres | "8/12", com o desenho do fogão, ao lado do saldo | Pedido do usuário. "8 de 12 fogões livres" descartado por ele: comprido demais |
| Resposta ao clique | O selo "No fogão ×2", os fogões livres e o saldo mudam na hora | O Cardápio cobre a cozinha: não dá para ver o fogão acender |
| Cliques seguidos | Entram em fila e vão um a um ao servidor, como os móveis | Um clique dado antes da resposta se perdia |
| Ordem dos cards | Não muda enquanto a aba está aberta, nem em "Para variar" | Se o prato escolhido sumisse, outro cairia debaixo do próximo clique |

## 2026-12-24 — Todo prato tem uma descrição

**Pedido do usuário**, que gostou do texto do gib nas notas da versão. Substitui o "só linhas de número" da tooltip do prato, de
[Cards de moedas, diamantes, reputação e pratos mais curtos](#2026-12-23--cards-de-moedas-diamantes-reputação-e-pratos-mais-curtos).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Parabéns de nível | Cada prato novo em uma linha, com arte, nome e descrição. As peças da loja seguem 3 por linha | O jogador acabou de ganhar o prato e está com tempo de ler |
| Tooltip do cardápio | A descrição logo abaixo do nome; os números não mudam. Vale também para prato bloqueado | É onde se relê quando quiser, e dá vontade de chegar lá |
| Onde não aparece | Card do cardápio, painel do fogão e cardápio do vizinho | O card já tem seis informações; o painel abre toda hora e cansaria; os cards do vizinho são pequenos |
| Texto | Uma ou duas frases curtas, até uns 90 caracteres, sem número de jogo. Uns fazem graça, outros só dão fome | Número muda no balanceamento, e piada em todos cansa |

## 2026-12-23 — Coleções da loja em galeria, não em abas

**Problema** (levantado pelo usuário): coleções novas vão continuar chegando, e com 9 as abas já ocupavam três linhas no celular.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Formato | Um cartão por coleção, com foto, o nível em que libera e "4 de 12 peças"; tocar abre as peças, com um botão para voltar | Cabem dezenas. Abas que rolam para o lado descartadas: escondem as últimas, que são as mais ricas |
| Ordem | As começadas, depois as outras já liberadas. Uma completa passa para trás das começadas | O que interessa agora fica no alto |
| Trancadas | A coleção libera junto com a sua primeira peça. Das trancadas, só a próxima aparece, em cinza, com cadeado, e não abre | Pedido do usuário: não mostrar tudo de cara. Esconder todas descartado: a próxima dá vontade de subir de nível, como no resto da loja |
| Visual do cartão | Foto em papel, presa na parede da loja por um alfinete, um pouco torta; endireita com o mouse em cima | Pedido do usuário: não parecer mais um produto |
| Foto | Montada por `art/line-photos.mjs` com os PNGs do jogo | Mostra as peças de verdade e se refaz sozinha. Foto tirada da tela descartada: traz clientes, números e botões |
| Coleção que acabou de chegar | A loja abre na galeria, com "Novo" no cartão; vindo dos parabéns de nível, abre direto na coleção | Antes, a aba dela abria sozinha |

**Custo aceito:** um clique a mais para ver as peças.

## 2026-12-23 — Menos texto ao posicionar móveis e na Equipe

**Pedido do usuário:** a explicação mudava a cada quadrado e quebrava a barra; a cor já basta. Substitui, na barra de
posicionamento e em Equipe, o que diz [A tela explica as mecânicas](#2026-12-21--a-tela-explica-as-mecânicas).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Barra de posicionamento | Só nome, preço, como colocar e botões. Saem "Cabe aqui", o motivo de a cadeira não contar e os lugares ganhos ou perdidos | A barra não muda de tamanho com o móvel na mão. O motivo continua ao clicar na cadeira e no editor |
| Cadeira na mão | Contorno e piso vermelhos onde não contaria como lugar (antes, verdes: cabia) | Sem o texto, o verde enganaria. O móvel inteiro avermelhado continua só para onde não cabe |
| Equipe | Uma linha: lugares por garçom, lugares do salão e quantos estão sem garçom. Saem os conselhos e os clientes/h | Os clientes/h já estão no topo da tela |
| Contratar | O preço vai no botão, como na loja; no limite, só o nível do próximo garçom | Um botão apagado não ajudava |

## 2026-12-23 — Cardápio de couro e papel, Loja com cara de fachada

**Problema** (levantado pelo usuário): ele não gostou do quadro-negro. A revisão das duas janelas também mostrou que a novidade ficava no fim da
lista, o ganho do fogão só aparecia na tooltip e cabiam 3 cards inteiros por vez na loja. Substitui a lousa de
[HUD com a mesma arte da cena](#2026-12-22--hud-com-a-mesma-arte-da-cena).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Visual | Cada janela é o seu ícone da barra, aberto: o **Cardápio** é um menu de couro com página de papel; a **Loja**, uma fachada com toldo, placa e parede de tábuas verde-claras | Pedido de textura, diferente em cada uma. Papel nas duas descartado: já é o miolo de todos os outros painéis. Parede de madeira clara testada na loja, e o usuário preferiu a verde |
| Tamanho | As duas iguais, até 960×752 (eram 768×560 e 768×608). No celular, 88% da altura | Em 1440×900 cabem 8 cards inteiros na loja (eram 3) e 10 pratos no cardápio (eram 4) |
| Encaixe | Moldura vazada, com a textura repetida atrás em tamanho fixo; o toldo repete listras inteiras | Uma imagem do tamanho da janela esticaria no celular |
| Ordem da loja | O mais novo primeiro, como no cardápio; o que falta liberar, por último. Coleções e eventos seguem na ordem dos níveis | A bolinha avisava de uma peça que estava no fim da lista |
| Card do prato | **Lucro** no lugar de "Vende por"; a venda total foi para a tooltip | Ninguém precisa fazer a conta para escolher |
| Card do fogão | Mostra "−10% de tempo" e "+15% porções" | É o motivo da compra |
| "Média" | Sai do card; a frase da aba e a tooltip explicam | "16 média" parecia uma nota mediana |
| Sem saldo | Preço em vermelho, com borda tracejada, nas duas | Botão cinza não dizia o motivo |
| Amarelo | Só para compra, seleção e missão. "Novo" é terracota, e a bolinha é a vermelha da barra | Tudo era amarelo, e a bolinha rosa sumia na aba escolhida |
| Celular | As seções da loja ficam em uma linha que desliza | A grade de duas linhas tomava o lugar dos cards |

**Como:** `gm-frame-menu`, `gm-frame-shop`, `gm-awning` e `gm-board` em `game-ui/frames.css`; arte em `asset-drafts/v29-modais`, com
`jobs-modais.mjs` e `process-modais.mjs`.

## 2026-12-23 — O modal de versão só conta novidade que empolga

**Pedido do usuário:** o jogador já percebe as melhorias jogando. Completa
[Notas de versão em um modal ao abrir o jogo](#2026-12-23--notas-de-versão-em-um-modal-ao-abrir-o-jogo).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| O que entra | Pratos e móveis novos, eventos, mecânica nova ou refeita, balanceamento que muda como se joga | Melhoria de tela, arte redesenhada e correção ficam de fora: escondiam as novidades |
| Texto | Uma ou duas frases, até 120 letras | Jogo casual: a nota dá vontade de experimentar, e a tela explica as regras na hora |
| Largura | Mais largo que os outros painéis, com duas notas lado a lado; no celular, uma por linha | Em uma coluna estreita, só duas notas cabiam sem rolar |
| Rever | Botão "Novidades" no perfil, só com a última versão | É raro e não é da partida, como sair. Histórico completo descartado pelo usuário: basta a última |
| Personagem | A nota pode mostrar um cliente ao lado do texto | A visita da Aurora não tem prato nem móvel para ilustrar |

## 2026-12-23 — Janela de níveis ao clicar na barra de XP

**Pedido do usuário.** Substitui a linha "Próximo nível" de
[A loja mostra só a próxima novidade de cada tipo](decoracao.md#2026-12-22--a-loja-mostra-só-a-próxima-novidade-de-cada-tipo).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Mouse em cima | Só quanto XP falta para o próximo nível | O cartão com tudo o que o nível libera era grande demais para uma espiada |
| Clique ou toque | Abre uma janela com os níveis lado a lado; setas da tela e do teclado passam de um em um | Dá para rever o que cada nível liberou |
| Até onde vai | Do 2 até o próximo, que já vem selecionado | Mostrar todos continua descartado: estragaria a surpresa. O 1 fica de fora porque ninguém ganha nada ao chegar nele |
| Próximo nível | Cinza, com cadeado no selo e em cada item, etiqueta "Bloqueado", barra de XP e "Você vai ganhar" | Precisa ficar claro que ainda não é do jogador. O cinza já é o "bloqueado" da loja; o cadeado é arte nova |
| Lista de cada nível | Completa, sem o "+N" dos parabéns | Aqui o jogador veio justamente para ver tudo |
| Boost de XP | As porções que faltam aparecem na janela, no próximo nível | Saem do card, que agora tem uma frase só |

## 2026-12-23 — Despensa na barra, e o balcão em números

**Pedido do usuário:** pegar o tempero ou a poção e pôr direto no balcão ou no fogão; e um cartão de balcão com menos texto, com
ícones, no mesmo padrão do fogão. Substitui "Detalhes" e o "sem botão pulsando" de "Ensinar", de
[Tempero aparece na cor do balcão](#2026-12-23--tempero-aparece-na-cor-do-balcão-e-a-despensa-entra-na-loja).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Dois caminhos | Pela Despensa, com o item na mão, ou pelo cartão do balcão e o painel do fogão | O primeiro serve para vários seguidos; o segundo, para um só |
| Item na mão | Só os lugares onde ele serve se destacam, com o ganho escrito. No balcão, o ganho toma o lugar do número de porções | Nenhum balão novo sobre a cena, e a combinação se vê no "+2" ao lado do "+1", sem texto |
| Botão na barra | Aparece no nível 10, com o primeiro tempero | Antes disso não haveria o que mostrar |
| Padrão | Passar o mouse mostra, clicar age. Vale para o que muda sozinho: fogão e balcão | O fogão já era assim. Mostrar só no clique descartado: seriam dois cliques para comparar dois balcões |
| Clique no balcão | O mesmo cartão, com os botões. Continua aberto depois de temperar | No toque não há mouse, e os números mostram o que o tempero fez |
| O que o cartão diz | Porções e preço, temperadas e bônus, quanto rende ao todo, quanto os balcões duram | Pedido do usuário. Saem o nome do móvel, a decoração e as duas frases de regra; o balcão vazio ainda diz o que é |
| Mesa, cadeira e enfeite | Continuam no clique | Não mudam sozinhos, e um cartão a cada enfeite sob o mouse atrapalharia |

## 2026-12-23 — A ampliação aparece ao lado da sala

**Pedido do usuário:** mostrar a ampliação nas laterais da lanchonete quando estiver disponível para comprar.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| O que aparece | O terreno que a sala ocuparia, pontilhado nos dois lados da frente, com uma seta verde em cada um | Mostra o tamanho real do que se compra. Placas com o preço, e depois só setas sem o terreno, testadas e trocadas a pedido do usuário |
| Seta | Arte do Codex vista de cima, que a cena deita no chão, com uma cópia escura embaixo para dar espessura | Fica no ângulo exato do piso. Haste comprida e cabeça pequena: deitada, uma seta curta e gordinha não parece seta |
| Quando | Do nível que libera até a compra, mesmo sem saldo; sem saldo, fica apagada | Só com saldo descartado: a marca sumiria e voltaria a cada compra |
| Clique | Abre uma confirmação, com o tamanho e o preço | A última custa 100 mil moedas: um clique errado na cena não pode gastar isso |
| Edição e visita | Não aparece | Na edição nada disputa com os móveis, e a compra é do dono |
| Loja | A aba Ampliação continua | É para lá que a missão aponta, e onde se vê o nível da próxima |

## 2026-12-23 — Editor sem botões sobre a sala

**Pedido do usuário:** eram muitos botões na frente dos móveis, e vários sobravam. Substitui "ações junto do selecionado" de
[Editor de layout por manipulação direta](decoracao.md#2026-12-22--editor-de-layout-por-manipulação-direta).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Lugar | As ações do móvel selecionado vão para a barra de baixo, no lugar de Loja e Baú | Nada cobre a sala, e a barra não cresce. Custo aceito: para abrir a loja, clicar fora do móvel antes |
| Mover e "Mais um" | Saem | Arrastar já move, e comprar pela loja já continua com outro igual na mão |
| Evoluir e Trocar | Saem da edição | Estão no Cardápio, no painel do fogão e no botão direito |
| Vender | Sai com o mouse, onde o botão direito vende fora da edição e `Delete` vende dentro dela. Continua no toque | No toque não há menu do botão direito: sem o botão, não haveria como vender |
| Nome da entrada | "Mover, guardar ou vender" vira "Editar móvel" | Com o mouse, vender não aparece mais lá |

## 2026-12-23 — Botão direito abre o menu do móvel, e o balão do fogão encolhe

**Pedido do usuário:** evoluir um fogão antes de cozinhar nele, aproveitar o botão direito e tirar informação de cima
dos fogões lado a lado, onde o texto de um cobria o outro.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Botão direito | No modo jogar, abre um menu ao lado do móvel. Na edição, continua girando | Lá os botões já ficam junto do móvel selecionado, e girar é o que mais se repete |
| Mover pelo menu | Coloca e volta ao jogo, sem passar pela edição | Quem quer mudar uma peça só não precisa entrar e sair de um modo |
| Guardar e vender com comida | Aparecem apagados, com o motivo | Sumir com eles pareceria um erro |
| Toque | Sem menu: tudo o que está nele já se faz tocando | Toque longo descartado por ora: disputa com arrastar a câmera |
| Balão do fogão | Só o prato, com um anel que se enche. Saem a barra e o tempo escrito | Cabe na largura de um fogão |
| Tempo | Em uma tooltip, com o mouse em cima: prato, quanto falta e o lembrete do botão direito | O próximo prato a ficar pronto já está no card de clientes/h |
| Evoluir no Cardápio | O botão, que já existia no rodapé, passa a ser amarelo | Parecia texto, e o usuário não o encontrou |

## 2026-12-23 — Tempero aparece na cor do balcão, e a Despensa entra na Loja

**Pedido do usuário:** cuidar de como a informação aparece, porque a tela já tem muita coisa sobre coisa.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Na cena | O número de porções do balcão, que já existia, fica verde quando o prato sai temperado | Nenhum balão novo. Ícone do pote sobre o balcão e contador na barra do topo descartados: seriam mais uma camada |
| Detalhes | No cartão do balcão clicado: preço já com o tempero e quantas porções restam | Quem quer saber clica. O preço ali é o que o cliente paga |
| Pote que acaba | Sem aviso: o número volta à cor de sempre | Perder um bônus barato não merece interromper |
| Poção | Uma linha no painel do fogão, só com o prato cozinhando, dizendo quanto cada uma tira daquele prato. Some depois de usada | O número real evita gastar a poção cara quando a barata tira o mesmo |
| Loja | "Despensa" fica no lugar do Boost de XP, com ele em uma das abas. Continuam 7 seções. Substitui "Sozinhas: XP em dobro" de [Loja com 7 seções](#2026-12-23--loja-com-7-seções-e-os-tipos-em-abas) e "Onde" de [XP em dobro por Diamantes](progressao.md#2026-12-22--xp-em-dobro-por-diamantes-contado-em-porções) | Junta o que se gasta, à parte do que mobilia a sala |
| Quantidade | "Levar 1, 5 ou 10" uma vez só, no alto da aba | Botões de − e + em cada card descartados: seriam 3 controles por item |
| Ensinar | A missão "Toque de tempero" traz de volta o cartão do guia (`guided`), sem balão nem botão pulsando | As lições já acabaram no nível 10, e o cartão explica o passo a passo onde o jogador já aprendeu a olhar |
| Quando a missão abre | No nível 10, fora das 3 vagas | Na fila, quem já tem 3 metas longas só a veria depois de concluir duas |

## 2026-12-23 — Notas de versão em um modal ao abrir o jogo

**Pedido do usuário:** contar ao jogador as mudanças que interessam a ele, desde a última versão que viu.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Notas | Um arquivo Markdown por mudança em `patch-notes/`, escrito junto com a mudança | Vários agentes trabalham na mesma pasta: um arquivo único daria conflito. E quem fez a mudança é quem melhor a explica |
| Versão | A skill `commit-releases` transforma as notas em uma entrada de `RELEASES`, no catálogo, e apaga os arquivos | Conteúdo tipado e testado, com a arte dos pratos e móveis. Ler Markdown no jogo descartado: pediria um interpretador e arquivos a mais no deploy |
| Número | 1, 2, 3... | Só precisa dizer o que vem depois do quê |
| Última vista | Por navegador, como os parabéns de nível | Sem tabela nem ação novas. Custo aceito: quem joga em dois aparelhos vê a mesma nota em cada um |
| Quem vê o quê | Tudo desde a última vista; em um navegador novo, só a versão atual; quem está começando, nada | Para quem chega hoje, tudo é novo |

## 2026-12-23 — Cards de moedas, diamantes, reputação e pratos mais curtos

Pedidos do usuário.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Moedas e Diamantes | Uma frase cada, com a principal forma de ganhar | As outras se descobrem jogando |
| Reputação | Só quem avalia bem e quem avalia mal | Fechar antes de sair e quanto a comida dura já estão no card da porta |
| Tooltip do prato | Só linhas de número: porções, preço por porção, lucro, em quanto tempo vende e prazo no fogão | "Vendido inteiro" e XP já estão no card |
| Modo de fazer | Sai da tela. Substitui essa linha de [Sem etapas de preparo](salao.md#2026-12-23--sem-etapas-de-preparo-escolheu-já-cozinha) | Texto demais. `prepSteps` fica no catálogo, caso o preparo volte |

## 2026-12-23 — Card de clientes/h com dois tempos, sem dicas

Pedido do usuário. Substitui as dicas desse card, de [A tela explica as mecânicas](#2026-12-21--a-tela-explica-as-mecânicas).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Dicas | Saem todas, inclusive os avisos de cadeira e de garçom | Texto demais. Os avisos continuam na cadeira clicada, no editor e em Equipe |
| Comida no balcão | Quanto dura, em minutos inteiros e com "~" | É estimativa pelo movimento normal e só muda quando uma porção sai: com segundos, a contagem voltaria a cada sincronização |
| Próximo prato | Quanto falta para haver um prato a levar do fogão ao balcão; "Pronto!" quando já há | É a próxima vez que o jogo precisa do jogador. Prato pronto sem balcão livre não conta |

## 2026-12-23 — "XP em dobro" vira "Boost de XP"

**Decisão** (pedida pelo usuário): o nome na tela e no GDD passa a ser **Boost de XP**, com dois chevrons verdes para cima no ícone,
o sinal mais comum de "aumento". As decisões antigas ficam com o nome da época.

**Alternativa descartada:** seta com um chevron embaixo. Pequena, parece o ícone de XP, que já é uma seta.

## 2026-12-23 — A loja mostra quanto a peça vale, sem comparar

**Decisão** (pedida pelo usuário): todo card mostra a nota da própria peça, sem sinal. Piso, parede e porta deixam de mostrar a
diferença para o que está em uso, o que substitui essa parte de
[Enfeite nunca tira pontos](decoracao.md#2026-12-22--enfeite-nunca-tira-pontos-e-a-loja-mostra-a-nota-da-peça).
Enfeite que já tem 4 iguais na sala mostra a nota apagada, e a tooltip explica.

## 2026-12-23 — Topo sem molduras, tela cheia e menos texto na loja

Pedidos do usuário. Substitui o cartão da lanchonete e o quadro da barra de XP de
[Topo sem o logo](#2026-12-23--topo-sem-o-logo-cartão-da-lanchonete-e-xp-à-parte).

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| XP | Barra solta sobre a cena, com o selo do nível na ponta e os números dentro | Uma moldura só para ela pesava |
| Nome da lanchonete | Texto contornado em cima da barra de XP, sem clique | Aparece sem parecer um botão |
| Perfil | Abre pelo avatar, no canto direito. "Sair" foi para dentro dele | Mudar nome e sair são raros e não merecem espaço fixo |
| Tela cheia | Botão entre Música e o avatar, também na visita. Some onde o navegador não permite (iPhone) | Botão que não faz nada confunde |
| Celular | Topo em 2 linhas, reputação com uma estrela, e o cartão da missão começa recolhido | Eram 4 linhas, e o cartão cobria os fogões |
| Card da loja | Só nome, pontos e preço. Coleção, tamanho e conjuntos vão para a tooltip, a mesma do cardápio (mouse em cima ou "i") | Texto demais em cada item |
| Descrições | Uma ou duas frases por aba; fogões, balcões e ampliação ficam sem | O resto se descobre jogando |
| Pontos de decoração | Ícone próprio, uma flor, na loja, no móvel clicado e no card de clientes/h | Antes não havia ícone: o card de clientes/h usava o desenho do vaso, que é um item à venda |

## 2026-12-23 — Loja com 7 seções, e os tipos em abas

**Problema** (levantado pelo usuário): a loja tinha 13 seções no mesmo nível, quase todas com 3 cards no nível 10.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Grupos | Cozinha, Mesas e cadeiras, Enfeites e Reforma, com os tipos em abas | Junta o que se compra junto ou segue a mesma regra. Uma lista só por grupo descartada: cada tipo tem sua explicação, e Enfeites teria 24 cards seguidos |
| Reforma | Pisos, Paredes, Portas e Ampliação, com a Ampliação por último | É o que muda a lanchonete em si. A Ampliação é um card só, quase sempre bloqueado ou já comprado; quando é novidade ou missão, a seção abre nela |
| Sozinhas | Coleções, XP em dobro e Baú | Coleções mostra as mesmas peças por outro critério, e o XP não tem a ver com a sala. O Baú não vende nada: fica no fim, separado |
| Ícones | Um por seção, feitos no Codex | Com poucas seções, dá para achar pelo desenho. No celular, viram uma grade de 4 colunas |

**Custo aceito:** um clique a mais para alguns tipos.

**Em aberto:** tirar o Baú da loja.

## 2026-12-23 — Topo sem o logo: cartão da lanchonete e XP à parte

**Pedido do usuário:** não faz sentido um quadro com "Lanche Mania" e a barra de XP.

**Decisão:** o logo sai do topo do jogo (continua na entrada). No lugar, dois quadros: o **cartão da
lanchonete**, com avatar, nome dela e nome do jogador, que abre o perfil; e a **barra de XP**, sozinha.
No celular, o cartão divide a primeira linha com música e sair, e o XP fica na segunda.

**Alternativa descartada:** um botão "Perfil" na barra de baixo. Ela é do dia a dia, e o cartão já mostra o
que o perfil muda.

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

## 2026-12-22 — Botão principal verde

**Decisão** (pedida pelo usuário): o botão principal (`gm-btn-primary`) deixa
de ser terracota e passa a verde em todo o jogo. O terracota se confundia com
o vermelho de vender e descartar, que agora é a única cor de ação destrutiva.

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

## 2026-12-21 — A tela explica as mecânicas

**Problema:** jogando, a reputação e os clientes/h mudavam sem explicação.
Uma cadeira longe da mesa não contava como lugar e nada avisava; clientes
perdidos com o balcão vazio derrubavam a reputação sem ligar causa e efeito.

**Revista em 2026-12-22** (pedido do usuário): XP e nível ficam sem card; o
jogador entende jogando.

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
