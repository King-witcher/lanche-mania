# Personagens

Quem é cada pessoa que aparece na lanchonete: a voz, as relações e o visual.
Leia antes de escrever uma fala, criar alguém ou refazer um desenho.

- **Falas**: [characters.ts](../src/modules/catalog/content/characters.ts) (o que a
  pessoa diz sozinha) e [dialogues.ts](../src/modules/catalog/content/dialogues.ts)
  (conversas). Este documento não repete as falas, só explica quem fala.
- **Arte**: `art/sprites/actors/<chave>/<chave>_<pose>.png` (o jogo lê o WebP gerado em `public/sprites/`).
- **Regras de quando falam**: [GDD §6](GDD.md). Motivos: [decisions/personagens.md](decisions/personagens.md)
  (2026-12-22, Personagens).

## Cuidados com o elenco

1. **A pessoa vem antes da origem ou da fé.** O que gera assunto é ofício, mania
   ou hobby. Ninguém fala só de onde veio nem do que acredita.
2. **Origem, cor e religião nunca são motivo de rixa nem de piada.**
3. **Olhe o elenco inteiro por papel** antes de criar alguém: nenhuma etnia
   concentrada em quem serve, e nenhum visual que lembre um estereótipo de serviço.
4. **Fé com reciprocidade**: o que uma recebe, a outra também recebe. Teresa e
   Dalva têm o mesmo número de bênçãos e saudações, e são respondidas com carinho. Dona Amarela também.
5. **Rixa é brincadeira de quem se gosta**: o assunto é bobo e ninguém humilha ninguém.
6. **Favorito vem da pessoa, não da origem nem da fé**: nada de prato "típico" para
   quem veio de fora.
7. **Nomes e visual originais**, sem lembrar personagens de outras obras.
8. **Variedade natural, sem vitrine**: o elenco é diverso como um bairro é. Ninguém entra para
   preencher cota nem ganha uma característica só para representar um grupo. Na dúvida, menos.

**Quem fala alto** (`loud` em `characters.ts`): Caíque, Dudu, Renata e Zuleide às vezes puxam assunto com alguém do outro lado da sala. Os
outros só conversam com quem está perto.

## Clientes

### Téo (`teo`)
- **Quem é**: estudante sonolento que escreve poemas em guardanapos.
- **Voz**: devagar, distraído, vê rima em tudo. Tímido quando o assunto é a Nina.
- **Relações**: gosta da Nina e se enrola para dizer; ela não percebe, ou finge.
- **Favoritos**: café coado, bolo de chocolate, chocolate quente, lámen (jantar de quem estuda até tarde).
- **Visual**: cabelo castanho cacheado, suéter mostarda de gola alta, calça marrom.

### Nina (`nina`)
- **Quem é**: conserta de tudo e não consegue ficar parada.
- **Voz**: rápida, prática, exclamativa. Compara tudo com ferramentas e peças.
- **Relações**: amiga do Téo; consertou o abajur dele.
- **Favoritos**: misto quente, pizza, churros.
- **Visual**: negra, cabelo preto preso em um pufe com elástico coral, macacão coral, camiseta branca.

### Seu Osvaldo (`osvaldo`)
- **Quem é**: carteiro aposentado. Vem sempre na **Filomena**, sua bicicleta.
- **Voz**: orgulhoso, cheio de "no meu tempo". Fala da Filomena como de uma pessoa.
- **Relações**: rival do Seu Waldir no dominó. Aurora vive avisando que ele vai
  pegar chuva. Kenji fotografou a Filomena. Velho conhecido do Tião.
- **Favoritos**: pão de queijo, bolinho de bacalhau, costela assada.
- **Visual**: grisalho, óculos redondos, bigode, cardigã verde, calça bege. A
  bicicleta é vermelha, com pneus creme, selim de couro e cesta de vime.

### Bia (`bia`)
- **Quem é**: devora livros de mistério e desconfia de todo mundo.
- **Voz**: de detetive: pistas, suspeitos, culpados. Odeia que contem o final.
- **Relações**: amiga da Min-ji, que a desenha. Encomenda livros com o Samir.
- **Favoritos**: coxinha, milk-shake de morango, escondidinho (tem algo escondido ali), coxinha de pato.
- **Visual**: cabelo preto curto com franja, moletom lilás, calça jeans.

### Caíque (`caique`)
- **Quem é**: contador que treina para a maratona e puxa conversa com todo mundo.
- **Voz**: animado e bem-humorado. Mede a vida em quilômetros.
- **Relações**: rixa com a Patrícia pela mesa da janela e pelas ligações dela.
  Dá palpite no nome da banda do Alex.
- **Favoritos**: açaí na tigela, panqueca de carne, limonada suíça (depois do treino), yakisoba (macarrão antes da corrida).
- **Visual**: negro, alto e magro, cabelo de topo reto, jaqueta azul-petróleo, tênis branco.

### Dona Lourdes (`lourdes`)
- **Quem é**: avó do Dudu e guardiã de um caderno de receitas secreto.
- **Voz**: doce, "meu bem", sempre com um palpite de tempero.
- **Relações**: rixa com a Dona Cida pelo bolo de cenoura e pelo caderno. Mima o
  Dudu. Cuida da violeta Judite, que comprou da Oksana.
- **Favoritos**: bolo de cenoura, quindim, nhoque da sorte.
- **Visual**: clara, coque branco, óculos redondos, blusa rosa, xale bege, saia ameixa.

### Rubens (`rubens`)
- **Quem é**: marceneiro de cara fechada e coração mole.
- **Voz**: frases curtas que começam com "Hum.". A emoção escapa no fim.
- **Relações**: fã secreto da banda do Alex, para quem fez um banquinho.
- **Favoritos**: lasanha, baião de dois, filé ao molho madeira (madeira é com ele).
- **Visual**: robusto, barba escura cheia, gorro vermelho, camisa xadrez vermelha, botas.

### Aurora (`aurora`)
- **Quem é**: linda e elegante, tem dinheiro e já conheceu o mundo, mas é humilde e
  "fala a língua" de todos. Entre uma viagem e outra, volta para a lanchonete. Quando falam bem
  da casa (4,5 estrelas ou mais), vem ver de perto e deixa 1 Diamante ([GDD §6](GDD.md)).
- **Voz**: simpática, simples e calorosa ("oi, gente"). Conta viagem como quem conta caso,
  nunca para se exibir. Ainda jura que vai chover, e ri quando erra.
- **Relações**: todo mundo tem muito respeito por ela: o Seu Waldir guarda a melhor cadeira,
  a Dona Cida briga para ela não recolher o prato. Teima com o Seu Osvaldo e a Oksana
  sobre a chuva. O Dudu pergunta das viagens.
- **Favoritos**: caldo verde, torta de limão, paella, combinado do chef.
- **Visual**: ruiva de cabelo longo ondulado, sardas, capa de chuva amarela, galochas vermelhas.
  É a preferida do usuário: não redesenhe sem pedido.
- **Evitar**: fala formal ou teatral, "querida", citar preço ou marca, dar lição de vida.

### Dudu (`dudu`)
- **Quem é**: criança, neto da Dona Lourdes. Faz mil perguntas por minuto.
- **Voz**: pergunta atrás de pergunta, exagero de criança. Adora brigadeiro.
- **Relações**: a avó acoberta os doces. Foi aluno da Dona Teresa. Dona Cida confere se ele comeu tudo.
- **Favoritos**: brigadeiro, milk-shake de morango, bolo de festa.
- **Visual**: baixinho e cabeçudo, pele marrom, cabelo cacheado, camiseta turquesa, bermuda laranja, mochila azul.

### Patrícia (`patricia`)
- **Quem é**: tem reunião em cinco minutos. Sempre.
- **Voz**: linguagem de escritório (agenda, ata, e-mail) aplicada ao lanche.
- **Relações**: rixa com o Caíque. Foge das histórias longas do Samir. A Joana salva o dia dela.
- **Favoritos**: empadinha, esfiha, salmão ao maracujá, temaki (dá para comer andando até a reunião).
- **Visual**: morena clara, rabo de cavalo baixo, blazer azul-marinho, calça cinza.

### Alex (`alex`)
- **Quem é**: toca baixo numa banda que muda de nome toda semana.
- **Voz**: ouve música em tudo; irônico e gentil. **Sem gênero definido**: evite
  palavras no masculino ou no feminino para falar de Alex.
- **Relações**: amizade improvável com o Rubens. Zé Carlos é fã da banda. Dona
  Teresa quer um baixo no coral.
- **Favoritos**: pastel de queijo, torta de frango, acarajé.
- **Visual**: cabelo verde-menta bagunçado, colete preto, camisa listrada, calça vinho.

### Seu Waldir (`waldir`)
- **Quem é**: rei do dominó da praça, segundo ele mesmo.
- **Voz**: de campeão, contando vantagem. Tudo é placar e partida.
- **Relações**: rival e grande amigo do Seu Osvaldo. A Dalva mede a pressão dele.
- **Favoritos**: x-salada, torta de frango, barreado.
- **Visual**: negro, gordinho, careca, bigode preto cheio, polo branca de gola laranja, sandálias.

### Kenji (`kenji`)
- **Quem é**: japonês, fotógrafo de casamentos. Chora em todos, até nos ensaios.
- **Voz**: sensível, de humor seco. Pensa em luz, enquadramento e capa.
- **Relações**: provoca o Samir (a foto demorada contra a história comprida).
- **Favoritos**: pudim de leite, estrogonofe, cartola.
- **Visual**: cabelo preto repartido de lado, jaqueta azul-índigo, câmera antiga no pescoço.
- **Evitar**: o clichê do japonês calado ou do turista com câmera.

### Samir (`samir`)
- **Quem é**: libanês, livreiro. Transforma qualquer pedido em uma longa história.
- **Bastidores** (não explicitar no jogo): é professor de história e ateu.
- **Voz**: acolhedora, de contador de histórias. Cita a avó exigente.
- **Relações**: provoca o Kenji. Vende livros para a Bia. Tenta contar histórias à Patrícia.
- **Favoritos**: tapioca, moqueca, petit gâteau.
- **Visual**: cabelo preto ondulado, barba aparada, camisa creme, colete vinho, cachecol areia e terracota.
- **Evitar**: dar a ele falas de fé, ou fazer do ateísmo ou da sala de aula um assunto.

### Oksana (`oksana`)
- **Quem é**: ucraniana, florista animada que dá nome a cada planta da loja.
- **Voz**: solar, conversa com as flores e usa verbos de jardim.
- **Relações**: vendeu a violeta Judite à Dona Lourdes. Troca mudas com a Dalva.
  Discorda da previsão do tempo da Aurora.
- **Favoritos**: suco de laranja, torta de limão, bobó de camarão.
- **Visual**: trança loira longa, blusa branca com bordado geométrico vermelho e preto, saia azul.
- **Evitar**: falar de guerra.

### Min-ji (`minji`)
- **Quem é**: coreana, ilustradora que desenha os outros clientes escondido.
- **Voz**: brincalhona, sempre com um prazo. Pensa em cores e páginas.
- **Relações**: amiga da Bia, com quem troca livros de mistério.
- **Favoritos**: pão na chapa, quindim, frapê de café.
- **Visual**: cabelo castanho longo com franja, boina rosa, blazer cinza largo, saia preta plissada.

### Dona Teresa (`teresa`)
- **Quem é**: professora aposentada, católica e a voz mais afinada do coral.
- **Voz**: serena, "meu bem", elogia como quem corrige prova. Abençoa ao chegar e
  ao sair: "Deus abençoe", "Fique com Deus", "Que Deus esteja com vocês".
- **Relações**: amiga da Dalva. Foi professora do Dudu. Canta com a Marlene. Quer o Alex no coral.
- **Favoritos**: bolo de fubá, estrogonofe, arroz-doce.
- **Visual**: morena clara, cabelo ondulado escuro com fios brancos, vestido azul-claro de gola
  branca, crucifixo pequeno, bolsa bege.

### Dalva (`dalva`)
- **Quem é**: enfermeira, umbandista e dona da horta mais cheirosa do bairro.
- **Voz**: calma e calorosa, cuida de todo mundo. Deseja axé e saúda com "Saravá".
- **Relações**: amiga da Dona Teresa. Troca mudas com a Oksana. Cuida da pressão do Seu Waldir.
- **Favoritos**: café coado, feijoada (a couve é da horta dela), camarão na moranga.
- **Visual**: negra, turbante branco, blusa de renda e saia longa brancas, dois fios de contas
  (azul e branco; verde e amarelo).

#### Vocabulário de fé

| | Dona Teresa (católica) | Dalva (umbandista) |
|---|---|---|
| O culto | missa | **gira** |
| O lugar | igreja | **terreiro** |
| Bênção ou desejo de bem | "Deus abençoe", "Fique com Deus" | "Muito axé", "Que Oxalá ilumine" |
| Saudação | "Que Deus esteja com vocês" | "Saravá" |
| Resposta dos garçons | "Amém" | "Axé", "Saravá" |
| Festa | quermesse | festa do terreiro |

- Não use saudações do candomblé (como "Motumbá") na Dalva: é outra religião.
- Entre as duas, só curiosidade e carinho: uma pergunta da fé da outra, elogia,
  oferece ajuda. Nunca comparar, converter ou tolerar "apesar de".

### Bianca (`bianca`)
- **Quem é**: faz moda e costura as próprias roupas góticas. Apaixonada por One Direction.
- **Voz**: dramática e divertida. Elogia comida como quem avalia um tecido.
- **Relações**: melhor amiga da Letícia, com quem disputa a playlist. Pede croquis
  à Min-ji. Faz o figurino da banda do Alex.
- **Favoritos**: brigadeiro, bolo de chocolate, floresta negra (tudo escuro, como o guarda-roupa).
- **Visual**: parda, cabelo azul-vivo cacheado curto, na altura do ombro, pinta na bochecha, batom
  preto, argola prateada, blazer preto sobre blusa de renda, saia preta com correntes prateadas, gargantilha
  com lua, polainas e botas pretas de plataforma. **Nada de roxo**: só preto, cinza e prata.
  Pedida pelo usuário: cabelo, pinta, batom, blazer, correntes e polainas não mudam.
- **Evitar**: tristeza ou coisa mórbida. O gótico dela é gosto de moda.

### Letícia (`leticia`)
- **Quem é**: estuda Sistemas de Informação. Muito fã de Taylor Swift e de One Direction, faz pulseirinhas para trocar.
- **Voz**: entusiasmada. Tem uma música para cada situação e, de vez em quando, uma piada de computação.
- **Relações**: melhor amiga da Bianca. Fez uma pulseira para a Joana.
- **Favoritos**: pão de queijo, pizza, banana split.
- **Visual**: pele clara bege, rosto arredondado, bochechas rosadas, batom vermelho, cabelo quase preto bem longo e
  ondulado com **franja jogada para o lado**, argolinha dourada, unhas vermelhas. Corpo médio: nem magra nem gorda.
  Roupa simples de quem é da computação: camiseta preta lisa, calça jeans preta, tênis preto de sola branca. A cor
  fica nas pulseirinhas turquesa e amarela. Pedidos pelo usuário: cabelo, corpo, camiseta e calça pretas não mudam.
  O preto dela é básico; renda, correntes e gargantilha são da Bianca.
- **Evitar**: desenhá-la parecida com a cantora.

**Artistas reais** (Bianca e Letícia): só o nome e o carinho de fã. Nada de trecho de letra,
fala sobre a vida de quem canta ou logotipo na roupa.

### Renata (`renata`)
- **Quem é**: arquiteta, grávida e a maior língua do bairro. Sabe de toda briga, noivado e bolo
  queimado: quem quer saber o que aconteceu pergunta para ela.
- **Voz**: venenosa e muito engraçada, com ritmo de quem segura o melhor para o final.
  Com os dela, é leal e generosa.
- **Relações**: amiga antiga da Malu, a madrinha do bebê. O Rubens fez o berço. A Bia a usa como testemunha. Defende a
  Patrícia. Tenta arrancar segredos do Otávio. Quando ela sai calada, todo mundo desconfia.
- **Favoritos**: açaí na tigela, bolinho de bacalhau, cuscuz paulista.
- **Visual**: negra, cabelo crespo volumoso e bem produzido, repartido de lado com presilha dourada, sorriso
  aberto de quem adora uma conversa, barriga de sete meses, lápis atrás da orelha, vestido terracota,
  camisa de linho creme aberta, sandálias. Pedido do usuário: sem dreads nem tranças, e sem cara de cobra.
- **Evitar**: fofoca que machuque (doença, traição, dinheiro, aparência). O assunto é bobo:
  dominó, bolo, papagaio. Exceção: o marido da Dona Amarela, porque é ela mesma quem conta para todo mundo. E nada de piada com o corpo dela.

### Malu (`malu`)
- **Quem é**: bióloga e professora universitária, uns quarenta anos. Estuda as aves que vivem na
  cidade. Almoça entre uma aula e outra, quase sempre com provas para corrigir.
- **Voz**: calma, inteligente, de humor seco. Fala mais de alunos, almoço e dominó do que de pássaros.
- **Relações**: amiga antiga da Renata, madrinha do bebê e a única que não solta fofoca. Ganha do
  Seu Waldir no dominó sem fazer alarde. A Nina conserta o projetor da sala dela. Responde ao Dudu.
  Tenta entender os truques do Ivo.
- **Favoritos**: pudim de leite, esfiha, filé à parmegiana.
- **Visual**: morena clara, cabelo castanho ondulado solto na altura do ombro, argolinhas douradas, camisa
  verde-sálvia aberta sobre camiseta branca, jeans, tênis branco, crachá da universidade no cordão, bolsa de lona.
- **Evitar**: jaleco, óculos de proteção, "eureca" e outros clichês de cientista. Pássaro é um
  assunto dela, não o único. Pedida pelo usuário: adulta, séria e normal.

### Farid (`farid`)
- **Quem é**: libanês, como o Samir, astrônomo do planetário. Trabalha à noite e troca os horários.
- **Voz**: serena, de humor seco. Mede tudo em planetas e estrelas. Adora contar o que
  querem dizer os nomes árabes das estrelas, como as de Órion: Rigel (pé), Mintaka (cinturão),
  Alnitak (cinto), Alnilam (fio de pérolas), Saiph (espada) e Betelgeuse, que nasceu de um
  erro de cópia. São fatos: confira o significado antes de usar outra estrela.
- **Relações**: grande amigo do Samir, que quer narrar as sessões do planetário. Teima com a
  Aurora (céu limpo contra chuva). Ajuda o Téo com as rimas.
  Mostra Órion ao Dudu e à Bianca, que quer copiar o cinto.
- **Favoritos**: pão na chapa (o café da manhã dele, à noite), panqueca de carne, picanha na chapa.
- **Visual**: bonito e elegante, jeito de professor, no mesmo estilo do Samir: pele azeitonada, cabelo ondulado
  grisalho penteado para trás, barba cheia grisalha (mancha lisa, sem fios), óculos finos, blazer verde-oliva com
  cotoveleiras, camisa azul-clara, calça cinza-escura. Pedido do usuário: nada de astronomia estampado na roupa.
- **Evitar**: supor a religião dele ou fazer da origem o assunto da amizade com o Samir.

### Zuleide (`zuleide`)
- **Quem é**: caminhoneira aposentada. Tem um atalho para todo lugar, sempre mais comprido.
- **Voz**: despachada, cheia de estrada.
- **Relações**: rixa com o Juninho (pressa). Compara o caminhão com a Filomena do Seu Osvaldo.
- **Favoritos**: x-salada, gib assado (carne no osso, de comer com a mão), leitão à pururuca.
- **Visual**: clara e bronzeada, cabelo grisalho curto e espetado, jaqueta de couro marrom com
  gola de lã, blusa turquesa, jeans, botas de cano alto.

### Breno (`breno`)
- **Quem é**: professor de dança de salão.
- **Voz**: galante e leve. Tudo é passo, giro e compasso.
- **Relações**: dança os boleros da Marlene. Dá aulas de cinco minutos à Patrícia.
- **Favoritos**: tapioca, baião de dois, torta holandesa.
- **Visual**: claro, cabelo loiro-escuro para trás, barba curta, camisa coral, calça preta com suspensórios, sapatos de dança preto e branco.

### Otávio (`otavio`)
- **Quem é**: veterinário. Conversa com os pacientes e jura que eles respondem.
- **Voz**: carinhosa, de quem fala de bicho como de gente.
- **Relações**: resolve os casos de gato da Bia. Conhece os poodles que o Kenji fotografou.
  Guarda (mal) os segredos dos bichos quando a Renata pergunta.
- **Favoritos**: empadinha, moqueca, bacalhoada (os gatos aprovam).
- **Visual**: moreno claro, grande e gordinho, cabelo castanho cacheado bem curto, cavanhaque, uniforme
  verde-menta com uma patinha, estetoscópio, pelos de gato na calça, tamancos brancos.
- **Evitar**: piada com o peso.

### Dona Amarela (`amarela`)
- **Quem é**: 40 anos, evangélica, vive brava e reclama de tudo. Ciumenta e desconfiada: vê traição em
  tudo o que o marido faz, e ele nunca fez nada.
- **Voz**: "Ai que não sei o que...", "Tô o dia inteiro cansada...". Solta frases que parecem profundas e não dizem nada
  ("Quem acha que tem muito no fim não tem é nada"). Os bordões são do usuário: não mudam.
- **Relações**: não suporta a Dalva, que a trata bem, o que a irrita ainda mais. Conta do marido à Renata, que apura.
  Reclama do vizinho de cima à Helena.
- **Favoritos**: bolo de fubá, feijoada (com a couve da Dalva, o que ela não sabe), galinhada.
- **Visual**: branca, cabelo laranja-dourado em rabo de cavalo preso para trás, pele lisa de quem tem 40 anos, cara
  fechada, blusa creme de folhinhas, saia jeans comprida, sandálias, bolsinha vermelha.
- **Evitar**: dar à implicância com a Dalva um motivo de fé (é a couve, é a cara dela); piada com a religião dela; confirmar a
  traição ou deixar dúvida: o marido é fiel, e a graça é o ciúme dela.

### Célia (`celia`)
- **Quem é**: crítica gastronômica que vem disfarçada. Todo mundo reconhece.
- **Voz**: começa como crítica e se corrige no meio da frase ("Textura impecável! Digo... gostosinho, né?").
- **Relações**: a Bia desmonta o disfarce. O Tião se ofende com o bigode postiço. Tenta arrancar receita da Dona Lourdes.
- **Favoritos**: lasanha, quindim, pato no tucupi (o prato mais fino do cardápio).
- **Visual**: morena clara, cabelo castanho curto e liso, chapelão verde-escuro, óculos escuros redondos, bigode
  postiço torto, batom vinho, sobretudo bege de cinto, sapatos verdes.

### Gustavo (`gustavo`)
- **Quem é**: dublador. Todos conhecem a voz, ninguém lembra de onde.
- **Voz**: de trailer de cinema, narrando o próprio lanche.
- **Relações**: faz vozes para o Dudu. Dubla os vídeos do Kenji. Rixa com a Helena pelos uivos do trabalho.
- **Favoritos**: misto quente, mate gelado (é o que vai na garrafinha), samosa.
- **Visual**: negro, forte, cabelo curto com degradê, barba curta, camisa azul de folhagens brancas aberta sobre camiseta
  branca, calça bege, garrafinha térmica vermelha a tiracolo. **Boca fechada**, sorrindo: aberta, ficaria assim o jogo inteiro.

### Ulisses (`ulisses`)
- **Quem é**: vigia noturno do museu. Passa a madrugada fazendo tricô.
- **Voz**: mansa, sonolenta, de humor seco. Fala das estátuas como de colegas.
- **Relações**: amigo do Farid, que também trabalha à noite. Tricota para o bebê da Renata. Tem casos para a Bia e
  respostas para o Dudu.
- **Favoritos**: café coado, bolo de chocolate, rabanada.
- **Visual**: claro, alto e magro, cabelo grisalho curto, olhos de sono, jaqueta e calça azul-marinho, cachecol de tricô
  curto e mostarda, novelo e agulhas no bolso.
- **Evitar**: cachecol comprido ou listrado, que lembra personagem de série.

### Helena (`helena`)
- **Quem é**: síndica. Transforma qualquer assunto em comunicado.
- **Voz**: de ata e regimento, muito satisfeita consigo.
- **Relações**: rixa com Alex (ensaio da banda) e com o Gustavo (uivos). Marca reuniões com a Patrícia. Tenta guardar
  segredo da Renata.
- **Favoritos**: pastel de queijo, torta de limão, pavê (ela sempre faz a piada).
- **Visual**: bronzeada, cabelo grisalho ondulado e volumoso, óculos vermelhos de correntinha, blazer rosa-framboesa,
  blusa e calça brancas, molho de chaves na cintura.

### Davi (`davi`)
- **Quem é**: 17 anos, joga em campeonatos e acredita em tudo que diz "gamer" na caixa.
- **Voz**: de adolescente, com abreviação de mensagem ("mt", "vc", "slc", "tmj"). Quando duvidam dele: "Vc não me entende".
- **Relações**: o Rubens e a Dalva avisam que cadeira gamer destrói a coluna. A Letícia e a Nina desmontam o marketing (DPI, LED).
  Impressiona o Dudu. A Dona Teresa cobra a prova. Mostra o gib à Zuleide.
- **Favoritos**: coxinha, gib assado, dadinho de tapioca (é um dado).
- **Visual**: moreno claro, magro, cabelo preto liso bagunçado, moletom vermelho liso, calça de moletom cinza, headset preto e
  verde-limão no pescoço, tênis branco e verde-limão.
- **Evitar**: só falar de produto gamer (também tem escola, mãe e fome); citar jogo ou marca de verdade.

## Garçons

Na ordem em que são contratados. O **nome fica gravado no banco** e é o que liga o
garçom à sua arte: não renomeie nem reordene sem uma migração. Todos usam camisa
branca, colete marrom e avental creme; o lenço ou a gravata dá a cor de cada um.
Eles não têm falas próprias em `characters.ts`, só conversas.

### Joana (`joana`)
- **Quem é**: sabe de cor o pedido de todo mundo.
- **Voz**: esperta e afetuosa, sempre um passo à frente.
- **Relações**: já separa o lanche da Patrícia antes de ela pedir.
- **Visual**: negra, coque alto cacheado com faixa coral, argolas douradas, lenço coral.
  Aprovada pelo usuário.

### Tião (`tiao`)
- **Quem é**: trinta anos de bandeja, bigode impecável e nenhum copo quebrado.
  Família italiana, o que só aparece no visual.
- **Voz**: veterano vaidoso, conselhos com ironia.
- **Relações**: rixa com o Juninho (experiência contra pressa). Velho conhecido do Seu Osvaldo.
- **Visual**: pele clara azeitonada, cabelo penteado para trás com têmporas grisalhas,
  bigode fino de pontas curvadas, gravata-borboleta mostarda.

### Marlene (`marlene`)
- **Quem é**: canta bolero entre uma mesa e outra.
- **Voz**: dramática, romântica, resposta na ponta da língua.
- **Relações**: rixa com o Zé Carlos pelo rádio. Dueto com a Dona Teresa.
- **Visual**: clara, cabelo curto volumoso cor de vinho, batom vermelho, brincos e lenço verdes, saia.

### Zé Carlos (`ze_carlos`)
- **Quem é**: grandalhão, delicado e fã de rock.
- **Voz**: tranquila, faz-se de inocente.
- **Relações**: rixa com a Marlene pelo rádio. Fã da banda do Alex.
- **Visual**: grande, pele bronzeada, cabelo preto preso, costeletas, barba por fazer, gravata azul.

### Dona Cida (`cida`)
- **Quem é**: ninguém sai de barriga vazia no turno dela.
- **Voz**: mandona de tão carinhosa, "meu anjo".
- **Relações**: rixa com a Dona Lourdes pelo bolo de cenoura. Vigia o prato do Dudu.
- **Visual**: clara, cabelo curto cacheado loiro-prateado com presilha verde-água, óculos
  verde-água, saia longa. **Sem lenço na cabeça** (ver Cuidados, item 3).

### Juninho (`juninho`)
- **Quem é**: primeiro emprego e pressa de sobra.
- **Voz**: afobado, confiante demais.
- **Relações**: rixa com o Tião; quer levar quatro bandejas de uma vez.
- **Visual**: jovem, cabelo castanho bagunçado, gravata-borboleta marrom.

### Wesley (`wesley`)
- **Quem é**: 26 anos, joga futsal com os amigos depois do turno e se acha o craque do time.
  Muito fã do Neymar.
- **Voz**: confiante, brincalhona, com gíria de bola.
- **Relações**: rixa de vaidade com o Tião (cabelo contra bigode). Joga no mesmo time do Juninho.
  Chama o Caíque para completar o time.
- **Visual**: moreno, laterais raspadas e topo descolorido, risquinho na sobrancelha, brinco de
  brilhante, braços tatuados com a manga dobrada, lenço amarelo, tênis de futsal.
- **Evitar**: ficar parecido com o Neymar. Vale para ele a regra dos artistas reais: só o nome e o
  carinho de fã, sem falar da vida do jogador e sem camisa de time.

### Ivo (`ivo`)
- **Quem é**: uns 45 anos, mágico amador. As colheres somem, e nem sempre ele sabe para onde.
- **Voz**: misteriosa e teatral, até o truque dar errado.
- **Relações**: rixa com a Dona Cida pelos panos de prato. A Bia investiga as colheres, a Malu tenta
  entender os truques e o Dudu acredita em tudo.
- **Visual**: alto e magro, pele clara levemente bronzeada, cabelo castanho-escuro ondulado com uma
  mecha branca na frente, sobrancelhas expressivas, gravata-borboleta vinho, carta de baralho no
  bolso do colete.

## Quem se cruza com quem

| Tom | Pares |
|---|---|
| Rixa (balão vermelho) | Osvaldo × Waldir (dominó) · Lourdes × Cida (bolo) · Patrícia × Caíque (mesa) · Tião × Juninho (bandejas) · Tião × Wesley (bigode e cabelo) · Cida × Ivo (pano de prato) · Marlene × Zé Carlos (rádio) · Samir × Kenji (foto e história) · Aurora × Osvaldo (chuva) · Bianca × Letícia (playlist) · Farid × Aurora (céu) · Zuleide × Juninho (pressa) · Amarela × Dalva (couve) · Tião × Célia (bigode) · Helena × Gustavo (uivos) · Helena × Alex (ensaio) |
| Amizade | Téo e Nina · Bia e Min-ji · Bia e Samir · Alex e Rubens · Alex e Caíque · Alex e Teresa · Alex e Zé Carlos · Aurora e Oksana · Aurora e Cida · Aurora e Waldir · Aurora e Dudu · Oksana e Lourdes · Oksana e Dalva · Dudu e Lourdes · Dudu e Teresa · Dudu e Cida · Kenji e Osvaldo · Tião e Osvaldo · Samir e Patrícia · Joana e Patrícia · Dalva e Waldir · Marlene e Teresa · Osvaldo e Waldir · Bianca e Letícia · Bianca e Min-ji · Bianca e Alex · Letícia e Joana · Renata e Rubens · Renata e Malu · Malu e Waldir · Renata e Bia · Renata e Waldir · Renata e Patrícia · Renata e Otávio · Farid e Samir · Farid e Dudu · Farid e Malu · Farid e Bianca · Farid e Téo · Malu e Nina · Malu e Dudu · Zuleide e Osvaldo · Wesley e Juninho · Wesley e Caíque · Ivo e Bia · Ivo e Dudu · Ivo e Malu · Breno e Patrícia · Breno e Marlene · Otávio e Bia · Otávio e Kenji · Amarela e Renata · Amarela e Waldir · Amarela e Helena · Célia e Bia · Célia e Lourdes · Gustavo e Dudu · Gustavo e Kenji · Helena e Patrícia · Helena e Renata · Ulisses e Farid · Ulisses e Renata · Ulisses e Bia · Ulisses e Dudu · Davi e Rubens · Davi e Dalva · Davi e Letícia · Davi e Nina · Davi e Dudu · Davi e Kenji · Davi e Teresa · Davi e Zuleide |
| Rara | Teresa e Dalva (fé): saem da missa e da gira em horários parecidos, então uma costuma encontrar a outra |

Com uma conversa em `FRIENDS` ou `FAITH`, dois clientes também chegam, sentam e conversam juntos mais vezes
([GDD §6](GDD.md)). Só com rixa, não.

## Escrever falas novas

| Quero | Onde | Como |
|---|---|---|
| Fala sozinha | `lines` em `characters.ts` | `arrive` (sentou), `enjoy` (comendo), `shortMenu` (só há um prato no balcão), `visit` (só a Aurora, quando vem pela nota alta) |
| Papo geral | `GENERAL` | `between` com `customer` ou `waiter`; serve para qualquer um |
| História de dois | `FRIENDS` | as duas chaves em `between` |
| Rixa | `FEUDS` | com `tone: "feud"` |
| Cochicho sobre a Renata, que saiu calada | `SILENCE` | sobre o silêncio e a bomba que vem, nunca contra ela |
| Encantado com a sala | `CHARMED_LINES`, em `charmed-lines.ts` | qualquer cliente pode dizer: fale do lugar, nunca de si, e sem gênero |
| Bênção ou saudação ao chegar | `BLESSINGS` | personagem + `waiter` |
| Agradecimento na saída | `FAREWELLS` | quem vai embora fala primeiro |
| Fé, entre Teresa e Dalva | `FAITH` | com `rare: true` |
| Só durante um evento | `talk` do evento, em `content/events/` (Natal: `christmas-talk.ts`) | `lines` (`arrive`, `enjoy`) e `dialogues`; valem em qualquer dia dele, então nada de "amanhã é Natal" |

- Até **80 letras** por fala e de **2 a 4 turnos**. Quem está em primeiro no
  `between` começa, e os dois se alternam.
- `{outro}` vira o nome de quem escuta.
- Fala para qualquer pessoa não pode ter gênero: "Valeu", nunca "Obrigado".
- O jogo roda em tempo real: evite "bom dia" e "boa noite".
- `shortMenu`: a pessoa vai comer e gosta da casa, só queria ter mais o que escolher. Brinque, sem bronca, sem
  dizer qual é o prato e sem falar da nota.
- As estrelas são do cardápio ([GDD §6](GDD.md)): ninguém dá "cinco estrelas" a um prato.
- Prefira uma piada que só aquela pessoa faria. Se a fala serve para outra, é papo geral.
- Confira com `npx vitest run src/modules/catalog`.

## Criar ou mudar alguém

1. Escreva a pessoa aqui: quem é, voz, relações, visual e, se preciso, o que evitar.
2. Adicione em `characters.ts` (`CUSTOMERS` ou o fim de `WAITERS`) e dê ao menos
   uma conversa com alguém do elenco. Cliente precisa de 3 `favorites`: um prato até o
   nível 8, um do 9 ao 19 e um do 20 em diante, sem passar de 3 fãs por prato. Quem combinar com um prato novo pode ter
   um 4º, do nível 30 em diante: é o que dá fã aos pratos altos sem precisar de gente nova.
   Sem a arte pronta, a pessoa espera em `cast-awaiting-art.ts`, com as conversas dela.
3. Gere a arte com a skill `generate-art`, usando o **Visual** daqui na descrição.
   Cliente: frente e costas, com parado, 2 passos e sentado. Garçom não senta.
4. Para vir de bicicleta: `travels: "bike"` e dois quadros
   `<chave>_frente_pedalando_{1,2}.png`. A bicicleta estacionada é a mesma para todos.
5. Mudou a personalidade, uma relação ou o visual? Atualize este documento junto.
