# Personagens

Quem é cada pessoa que aparece na lanchonete: a voz, as relações e o visual.
Leia antes de escrever uma fala, criar alguém ou refazer um desenho.

- **Falas**: [characters.ts](../src/modules/catalog/content/characters.ts) (o que a
  pessoa diz sozinha) e [dialogues.ts](../src/modules/catalog/content/dialogues.ts)
  (conversas). Este documento não repete as falas, só explica quem fala.
- **Arte**: `public/sprites/actors/<chave>/<chave>_<pose>.png`.
- **Regras de quando falam**: [GDD §6](GDD.md). Motivos: [decisions.md](decisions.md)
  (2026-12-22, Personagens).

## Cuidados com o elenco

1. **A pessoa vem antes da origem ou da fé.** O que gera assunto é ofício, mania
   ou hobby. Ninguém fala só de onde veio nem do que acredita.
2. **Origem, cor e religião nunca são motivo de rixa nem de piada.**
3. **Olhe o elenco inteiro por papel** antes de criar alguém: nenhuma etnia
   concentrada em quem serve, e nenhum visual que lembre um estereótipo de serviço.
4. **Fé com reciprocidade**: o que uma recebe, a outra também recebe. Teresa e
   Dalva têm o mesmo número de bênçãos e saudações, e são respondidas com carinho.
5. **Rixa é brincadeira de quem se gosta**: o assunto é bobo e ninguém humilha ninguém.
6. **Nomes e visual originais**, sem lembrar personagens de outras obras.

## Clientes

### Téo (`teo`)
- **Quem é**: estudante sonolento que escreve poemas em guardanapos.
- **Voz**: devagar, distraído, vê rima em tudo. Tímido quando o assunto é a Nina.
- **Relações**: gosta da Nina e se enrola para dizer; ela não percebe, ou finge.
- **Visual**: cabelo castanho cacheado, suéter mostarda de gola alta, calça marrom.

### Nina (`nina`)
- **Quem é**: conserta de tudo e não consegue ficar parada.
- **Voz**: rápida, prática, exclamativa. Compara tudo com ferramentas e peças.
- **Relações**: amiga do Téo; consertou o abajur dele.
- **Visual**: negra, cabelo preto preso em um pufe com elástico coral, macacão coral, camiseta branca.

### Seu Osvaldo (`osvaldo`)
- **Quem é**: carteiro aposentado. Vem sempre na **Filomena**, sua bicicleta.
- **Voz**: orgulhoso, cheio de "no meu tempo". Fala da Filomena como de uma pessoa.
- **Relações**: rival do Seu Waldir no dominó. Aurora vive avisando que ele vai
  pegar chuva. Kenji fotografou a Filomena. Velho conhecido do Tião.
- **Visual**: grisalho, óculos redondos, bigode, cardigã verde, calça bege. A
  bicicleta é vermelha, com pneus creme, selim de couro e cesta de vime.

### Bia (`bia`)
- **Quem é**: devora livros de mistério e desconfia de todo mundo.
- **Voz**: de detetive: pistas, suspeitos, culpados. Odeia que contem o final.
- **Relações**: amiga da Min-ji, que a desenha. Encomenda livros com o Samir.
- **Visual**: cabelo preto curto com franja, moletom lilás, calça jeans.

### Caíque (`caique`)
- **Quem é**: contador que treina para a maratona e puxa conversa com todo mundo.
- **Voz**: animado e bem-humorado. Mede a vida em quilômetros.
- **Relações**: rixa com a Patrícia pela mesa da janela e pelas ligações dela.
  Dá palpite no nome da banda do Alex.
- **Visual**: negro, alto e magro, cabelo de topo reto, jaqueta azul-petróleo, tênis branco.

### Dona Lourdes (`lourdes`)
- **Quem é**: avó do Dudu e guardiã de um caderno de receitas secreto.
- **Voz**: doce, "meu bem", sempre com um palpite de tempero.
- **Relações**: rixa com a Dona Cida pelo bolo de cenoura e pelo caderno. Mima o
  Dudu. Cuida da violeta Judite, que comprou da Oksana.
- **Visual**: clara, coque branco, óculos redondos, blusa rosa, xale bege, saia ameixa.

### Rubens (`rubens`)
- **Quem é**: marceneiro de cara fechada e coração mole.
- **Voz**: frases curtas que começam com "Hum.". A emoção escapa no fim.
- **Relações**: fã secreto da banda do Alex, para quem fez um banquinho.
- **Visual**: robusto, barba escura cheia, gorro vermelho, camisa xadrez vermelha, botas.

### Aurora (`aurora`)
- **Quem é**: elegante até de galocha. Jura que sempre vai chover, e quase nunca acerta.
- **Voz**: refinada e teatral, como quem faz uma profecia. "Querida", "meu bem".
- **Relações**: avisa o Seu Osvaldo e a Oksana sobre a chuva.
- **Visual**: ruiva de cabelo longo ondulado, sardas, capa de chuva amarela, galochas vermelhas.
  É a preferida do usuário: não redesenhe sem pedido.

### Dudu (`dudu`)
- **Quem é**: criança, neto da Dona Lourdes. Faz mil perguntas por minuto.
- **Voz**: pergunta atrás de pergunta, exagero de criança. Adora brigadeiro.
- **Relações**: a avó acoberta os doces. Foi aluno da Dona Teresa. Dona Cida confere se ele comeu tudo.
- **Visual**: baixinho e cabeçudo, pele marrom, cabelo cacheado, camiseta turquesa, bermuda laranja, mochila azul.

### Patrícia (`patricia`)
- **Quem é**: tem reunião em cinco minutos. Sempre.
- **Voz**: linguagem de escritório (agenda, ata, e-mail) aplicada ao lanche.
- **Relações**: rixa com o Caíque. Foge das histórias longas do Samir. A Joana salva o dia dela.
- **Visual**: morena clara, rabo de cavalo baixo, blazer azul-marinho, calça cinza.

### Alex (`alex`)
- **Quem é**: toca baixo numa banda que muda de nome toda semana.
- **Voz**: ouve música em tudo; irônico e gentil. **Sem gênero definido**: evite
  palavras no masculino ou no feminino para falar de Alex.
- **Relações**: amizade improvável com o Rubens. Zé Carlos é fã da banda. Dona
  Teresa quer um baixo no coral.
- **Visual**: cabelo verde-menta bagunçado, colete preto, camisa listrada, calça vinho.

### Seu Waldir (`waldir`)
- **Quem é**: rei do dominó da praça, segundo ele mesmo.
- **Voz**: de campeão, contando vantagem. Tudo é placar e partida.
- **Relações**: rival e grande amigo do Seu Osvaldo. A Dalva mede a pressão dele.
- **Visual**: negro, gordinho, careca, bigode preto cheio, polo branca de gola laranja, sandálias.

### Kenji (`kenji`)
- **Quem é**: japonês, fotógrafo de casamentos. Chora em todos, até nos ensaios.
- **Voz**: sensível, de humor seco. Pensa em luz, enquadramento e capa.
- **Relações**: provoca o Samir (a foto demorada contra a história comprida).
- **Visual**: cabelo preto repartido de lado, jaqueta azul-índigo, câmera antiga no pescoço.
- **Evitar**: o clichê do japonês calado ou do turista com câmera.

### Samir (`samir`)
- **Quem é**: árabe, livreiro. Transforma qualquer pedido em uma longa história.
- **Voz**: acolhedora, de contador de histórias. Cita a avó exigente.
- **Relações**: provoca o Kenji. Vende livros para a Bia. Tenta contar histórias à Patrícia.
- **Visual**: cabelo preto ondulado, barba aparada, camisa creme, colete vinho, cachecol areia e terracota.
- **Evitar**: supor a religião dele, que nunca foi definida.

### Oksana (`oksana`)
- **Quem é**: ucraniana, florista animada que dá nome a cada planta da loja.
- **Voz**: solar, conversa com as flores e usa verbos de jardim.
- **Relações**: vendeu a violeta Judite à Dona Lourdes. Troca mudas com a Dalva.
  Discorda da previsão do tempo da Aurora.
- **Visual**: trança loira longa, blusa branca com bordado geométrico vermelho e preto, saia azul.
- **Evitar**: falar de guerra.

### Min-ji (`minji`)
- **Quem é**: coreana, ilustradora que desenha os outros clientes escondido.
- **Voz**: brincalhona, sempre com um prazo. Pensa em cores e páginas.
- **Relações**: amiga da Bia, com quem troca livros de mistério.
- **Visual**: cabelo castanho longo com franja, boina rosa, blazer cinza largo, saia preta plissada.

### Dona Teresa (`teresa`)
- **Quem é**: professora aposentada, católica e a voz mais afinada do coral.
- **Voz**: serena, "meu bem", elogia como quem corrige prova. Abençoa ao chegar e
  ao sair: "Deus abençoe", "Fique com Deus", "Que Deus esteja com vocês".
- **Relações**: amiga da Dalva. Foi professora do Dudu. Canta com a Marlene. Quer o Alex no coral.
- **Visual**: morena clara, cabelo ondulado escuro com fios brancos, vestido azul-claro de gola
  branca, crucifixo pequeno, bolsa bege.

### Dalva (`dalva`)
- **Quem é**: enfermeira, umbandista e dona da horta mais cheirosa do bairro.
- **Voz**: calma e calorosa, cuida de todo mundo. Deseja axé e saúda com "Saravá".
- **Relações**: amiga da Dona Teresa. Troca mudas com a Oksana. Cuida da pressão do Seu Waldir.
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

## Quem se cruza com quem

| Tom | Pares |
|---|---|
| Rixa (balão vermelho) | Osvaldo × Waldir (dominó) · Lourdes × Cida (bolo) · Patrícia × Caíque (mesa) · Tião × Juninho (bandejas) · Marlene × Zé Carlos (rádio) · Samir × Kenji (foto e história) · Aurora × Osvaldo (chuva) |
| Amizade | Téo e Nina · Bia e Min-ji · Bia e Samir · Alex e Rubens · Alex e Caíque · Alex e Teresa · Alex e Zé Carlos · Aurora e Oksana · Oksana e Lourdes · Oksana e Dalva · Dudu e Lourdes · Dudu e Teresa · Dudu e Cida · Kenji e Osvaldo · Tião e Osvaldo · Samir e Patrícia · Joana e Patrícia · Dalva e Waldir · Marlene e Teresa |
| Rara | Teresa e Dalva (fé): saem da missa e da gira em horários parecidos, então uma costuma encontrar a outra |

**Com um par só**, bons candidatos para as próximas histórias: Rubens (Alex),
Téo e Nina (um com o outro), Min-ji (Bia), Joana (Patrícia) e Juninho (Tião).

## Escrever falas novas

| Quero | Onde | Como |
|---|---|---|
| Fala sozinha | `lines` em `characters.ts` | `arrive` (sentou), `enjoy` (comendo), `noFood` (balcão vazio) |
| Papo geral | `GENERAL` | `between` com `customer` ou `waiter`; serve para qualquer um |
| História de dois | `FRIENDS` | as duas chaves em `between` |
| Rixa | `FEUDS` | com `tone: "feud"` |
| Bênção ou saudação ao chegar | `BLESSINGS` | personagem + `waiter` |
| Agradecimento na saída | `FAREWELLS` | quem vai embora fala primeiro |
| Fé, entre Teresa e Dalva | `FAITH` | com `rare: true` |

- Até **80 letras** por fala e de **2 a 4 turnos**. Quem está em primeiro no
  `between` começa, e os dois se alternam.
- `{outro}` vira o nome de quem escuta.
- Fala para qualquer pessoa não pode ter gênero: "Valeu", nunca "Obrigado".
- O jogo roda em tempo real: evite "bom dia" e "boa noite".
- Prefira uma piada que só aquela pessoa faria. Se a fala serve para outra, é papo geral.
- Confira com `npx vitest run src/modules/catalog`.

## Criar ou mudar alguém

1. Escreva a pessoa aqui: quem é, voz, relações, visual e, se preciso, o que evitar.
2. Adicione em `characters.ts` (`CUSTOMERS` ou o fim de `WAITERS`) e dê ao menos
   uma conversa com alguém do elenco.
3. Gere a arte com a skill `generate-art`, usando o **Visual** daqui na descrição.
   Cliente: frente e costas, com parado, 2 passos e sentado. Garçom não senta.
4. Para vir de bicicleta: `travels: "bike"` e dois quadros
   `<chave>_frente_pedalando_{1,2}.png`. A bicicleta estacionada é a mesma para todos.
5. Mudou a personalidade, uma relação ou o visual? Atualize este documento junto.
