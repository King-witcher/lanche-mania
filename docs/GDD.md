# Lanche Mania — Game Design Document

> Fonte da verdade sobre **o que** o jogo é. Mudou uma regra? Atualize aqui
> primeiro e registre o porquê em [decisions.md](decisions.md).
> Números de balanceamento ficam no código (`src/modules/catalog/content/` e
> nas constantes de cada domínio); este documento descreve as regras.

## 1. Visão

Jogo casual de gerenciamento de lanchonete em **tempo real**, no navegador,
inspirado no gênero de "cafés sociais" dos anos 2010. O jogador monta o
salão numa grade isométrica, cozinha pratos que levam minutos a dias reais,
coloca as porções no balcão e garçons servem os clientes, mesmo com o
jogador offline. O loop é: **escolher receita → esperar
→ servir no balcão antes de estragar → clientes consomem → moedas e XP →
comprar móveis, receitas e ampliações**.

**O jogo não tem fim**: os níveis sobem para sempre, e receitas, móveis e mecânicas novas chegam aos poucos, em
cada versão. O último nível com novidades é só até onde o conteúdo foi feito. Por isso, móveis e coleções podem liberar em
níveis que ainda não têm prato: a próxima leva de receitas chega até eles.

Uso doméstico (rede local), poucos jogadores, cada um com seu café.

## 2. Pilares

1. **Voltar mais tarde vale a pena**: o tempo real e o prato que estraga
   criam o ritmo de check-ins.
2. **Servidor é a verdade**: todo estado e todo cálculo de economia são
   feitos no servidor a partir de timestamps; o navegador só anima.
3. **Montar o seu espaço**: layout e decoração são parte da diversão e
   afetam o movimento.

## 3. Moedas e economia

| Moeda | Como ganha | Usa para |
|---|---|---|
| **Moedas** | clientes pagando porções (inclusive vizinhos, §12); ajudar vizinhos; recompensas de nível, missões e desafios; raspadinha do dia (§7) | receitas, móveis, evolução de fogões, pisos, paredes e portas, ampliações, conforto da casa (§6), garçons, temperos e poções (§4), pedir comida no vizinho e dar presentes (§12) |
| **Diamantes** (premium) | só jogando: +1 por nível (+3 a cada 5), algumas missões, metas com prazo, missões especiais, raspadinha do dia (§7), visita da Aurora (§6) | apressar um prato; móveis especiais; a última ampliação (§8); boost de XP (§7) |

- Nunca há dinheiro real. Toda alteração de saldo gera uma linha no
  **extrato** (ledger) com motivo, para auditoria e depuração.
- Saldo nunca fica negativo: a compra falha se faltar saldo.
- Vender um móvel devolve 50% do preço (arredondado para baixo) na mesma
  moeda. Pisos, paredes e portas não são reembolsáveis.

## 4. Cozinha (fogões)

Cada fogão tem um ciclo de estados, **derivado do tempo** (não há loop no
servidor):

```
vazio ──escolher receita (paga o custo)──▶ cozinhando
cozinhando ──(cookMs passou)──▶ pronto
pronto ──servir no balcão──▶ vazio       (porções no balcão)
pronto ──(freshMs passou)──▶ estragado
estragado ──limpar──▶ vazio              (sem reembolso)
cozinhando ou pronto ──jogar fora──▶ vazio (sem reembolso)
```

- **Servir passando o dedo** (ou o mouse): apertar em um fogão com prato pronto ou estragado e arrastar pelos outros serve ou limpa cada um, na hora.
  O prato pula para o balcão, com um som que sobe uma nota a cada um. Tocar em um por um também vale. Sem balcão livre, o prato fica no fogão, com um aviso.
  Arrastar a partir de qualquer outro lugar continua movendo a câmera.
- **Sem preparo**: escolher a receita já põe o prato no fogo, sem outros cliques. O modo de fazer
  ("Moer os grãos", "Bater a massa"...) fica só no catálogo: nenhuma tela mostra.
- **Vizinho ajudando** (§12): um vizinho pode limpar um fogão estragado na sua cozinha.
- **Modelos e níveis do fogão**: o fogão simples é o do começo. Todos os outros
  modelos cozinham melhor que ele, iguais entre si, e evoluem no lugar até o
  nível 3. O bônus é do nível, nunca do modelo: o estilo é escolha de gosto.

  | Fogão | Libera no nível do jogador | Tempo no fogo | Porções e ingredientes |
  |---|---|---|---|
  | Simples | início (extra, no 4) | normal | normal |
  | Outro modelo, nível 1 | o do modelo (o primeiro, no 9) | −10% | +15% |
  | Nível 2 | 11 (ou o do modelo) | −20% | +30% |
  | Nível 3 | 22 (ou o do modelo) | −30% | +50% |

  - **Trocar de modelo no lugar** (§8): qualquer fogão vira outro modelo e **mantém o nível**: paga o modelo novo menos metade do atual, sem pagar a evolução de novo. O
    simples não evolui: ele começa no nível 1 do modelo escolhido. Conta como compra daquela peça, mas não como um fogão a mais.
  - A loja só vende o nível 1. O custo do prato cresce com as porções, e o cardápio
    já mostra os números do fogão aberto.
  - Dá para evoluir ou trocar com um prato no fogo: o tempo dele não muda, e as
    porções seguem o nível na hora de servir. O tempo poupado aumenta o prazo do
    prato pronto, que nunca estraga antes do que estragaria no simples.
  - O fogão evoluído pode ir para o baú, e a venda devolve metade de tudo o que foi pago nele.

  | Modelo | Comprar | Trocar um simples | Evoluir ao 2 | Evoluir ao 3 |
  |---|---|---|---|---|
  | Simples | 2.000 | – | – | – |
  | Industrial | 4.500 | 3.500 | 15.000 | 60.000 |
  | Retrô | 9.000 | 8.000 | 15.000 | 60.000 |
  | Tandoor | 15.000 | 14.000 | 15.000 | 60.000 |
  | Esmaltado | 25.000 | 24.000 | 15.000 | 60.000 |
  | De gala | 32.000 | 31.000 | 15.000 | 60.000 |
- **Apressar**: com Diamantes, em um prato cozinhando. **−1 h** custa 1 e tira uma hora inteira, quantas vezes o jogador quiser;
  **Pronto agora** termina na hora e custa `max(1, ceil(horas restantes))`. Na última hora só há o segundo. Não muda por quanto tempo o prato pronto dura.
- **Relógio da cozinha**: no topo, ao lado da nota da casa, do nível 2 em diante. Mostra quanto falta para o próximo prato, ou "Pronto!", "Estragou", "Sem balcão" e
  "Vazio" (nada no fogo). Fica **vermelho** quando os balcões estão sem comida, há prato estragado ou sem balcão livre, ou falta menos de 2 h para um estragar. O cartão dele traz três
  horários: o próximo prato, até quando dura a comida do balcão (estimativa no movimento normal) e até quando nada estraga.
- **Despedida**: quando o jogador ocupa o último fogão e o próximo prato fica a 15 min ou mais, um garçom avisa "Tudo no fogo!" em uma janela no centro e diz
  que ele pode descansar, com os três horários do relógio. No máximo uma por hora com o jogo aberto, e nunca ao abrir o jogo. Vale do nível 2 em diante.
- **Jogar fora**: um prato cozinhando ou pronto pode ser descartado para
  liberar o fogão, sempre com confirmação. Não devolve moedas nem
  Diamantes e não conta para missões de cozinhar (que contam ao servir).
- O balão em cima do fogão mostra **qual prato** está nele em todos os
  estados: cozinhando (o anel em volta se enche), pronto (✓) e estragado (cinza, ✕). O nome do
  prato e o tempo que falta aparecem ao passar o mouse; no toque, ao abrir o fogão.
- Clicar num fogão com prato pronto serve direto; se todos os balcões estão
  com outro prato, abre o painel do fogão, que explica e oferece jogar fora.
- Receitas são liberadas por nível (catálogo): 69 pratos. São 2 no nível 1, 3 no nível 2,
  2 por nível do 3 ao 10 e 1 por nível do 11 ao 52 (o 13, o 19, o 24, o 31, o 37 e o 41 têm 2); os níveis seguintes ganham pratos nas próximas versões. O card mostra o nível de
  cada prato, e os mais novos vêm primeiro.
- **Pratos de evento** (§8): só vão ao fogo enquanto o evento dura, e podem voltar com ele. O que já está no fogão ou no balcão quando ele acaba é servido e
  vendido como sempre. No cardápio, vêm antes dos outros, com o símbolo do evento e o último dia. Contam como qualquer prato na variedade (§6) e não têm
  nenhum bônus: quem perde a data só perde o sabor. Ficam fora dos favoritos dos clientes, dos parabéns de nível e dos desafios que pedem um prato certo.
- **Três estilos de prato**, para nenhum ser o melhor em tudo:
  - **Rápido**: fica pronto em minutos e mantém o balcão cheio com o jogador
    por perto.
  - **Especial**: paga mais e dá mais XP por porção, mas rende pouco e acaba logo. É o que
    dá mais moedas para quem volta sempre.
  - **Para render**: muitas porções. Demora mais e segura o balcão enquanto o jogador está fora. Dá boas moedas,
    mas menos XP por porção: quem quer subir de nível fica por perto e cozinha os outros dois.
- **Cada vez mais gourmet**: do nível 51 em diante, os especiais são pratos finos, os rápidos trazem clássicos da lanchonete em versão
  caprichada (coxinha de pato), e os para render seguem comida de casa. É uma direção, não uma regra.
- **Moedas ou XP**: dentro de cada estilo, uns pratos pagam mais e outros dão mais XP, para o jogador escolher o que quer agora.
- Uma receita nova nunca é pior em tudo do que outra que o jogador já tem.
- Cada prato rápido novo rende mais por minuto de fogão que o rápido anterior, da tapioca em
  diante. Café e suco ficam fora da conta: rendem muito para acelerar o começo, mas pedem uma
  fornada a cada 1 a 3 min.
- Balanceamento-alvo (uso doméstico, jogo casual): custo ≈ 30% do bruto
  (`porções × preço`; o café coado, ~17%, e o suco de laranja, ~23%, ficam
  abaixo de propósito, para acelerar o começo), então todo prato vendido inteiro dá lucro; tudo
  sobrevive a um check-in de ~4 h, e os pratos para render levam pelo
  menos 30 h entre ir para o fogo e estragar, para quem entra uma vez por dia.
- **Cardápio**: cards com a arte do prato, tempo, XP, lucro da fornada e
  custo, com filtro por estilo e a aba **Para variar**, só com o que não está no balcão nem no fogão (§6); prato ainda não servido leva o selo "Novo", e o que já está em um balcão ou no fogo, "No balcão" ou "No fogão", para ver o que daria mais variedade (§6); os detalhes (porções, preço e XP por porção, venda total, em quanto tempo a fornada vende no salão do jogador, no movimento normal e como único prato, e o prazo no fogão) ficam numa tooltip, abaixo de uma descrição curta do prato. Só
  aparecem as receitas liberadas e as do próximo nível que traz novidade. O
  prato que a missão pede vem primeiro.
  O fogão vazio tem um contorno verde; com prato, a bolha dele diz como está. Na visita não há contorno: quem cozinha é o dono.
  Abre ao clicar num fogão vazio ou pelo botão Cardápio da barra, e diz quantos fogões estão livres. **Fica aberto
  enquanto houver um**: cada prato escolhido vai para o fogão livre de maior nível. Aberto por um fogão, o primeiro prato
  vai para ele. Tempos, porções e custos são sempre os do fogão que recebe o próximo, e o selo "No fogão" conta quantos já
  foram. Fecha sozinho depois do último fogão livre e, no tutorial (§7), depois de cada prato. Sem fogão livre, é só para
  consulta (clicar no prato mostra os detalhes).

### Despensa: temperos e poções

O que se compra na Loja, em Despensa, e se gasta na cozinha. Comprar mais soma ao que resta, nada vence com o tempo, e o
que o nível já liberou continua à venda. Cada item chega em um nível só seu, perto de um prato com que combina.

- **Como se usa**: o botão **Despensa** da barra de baixo (a partir do nível 10) mostra o que o jogador tem. Ele pega um item, os
  lugares onde ele serve se destacam com o ganho escrito ("+18" no balcão, "−1 h" no fogão), e cada clique aplica, até acabar
  o item, não haver mais onde usar ou ele dizer "Pronto". Também dá para começar pelo lugar: o cartão do balcão e o painel do fogão oferecem o que serve ali.
- **Tempero**: posto no prato de um balcão, faz as porções dele pagarem **moedas a mais, em valor fixo**. É um investimento:
  paga-se na hora e recebe-se conforme as porções saem, também com o jogador offline.

  | Tempero | Nível | Vale para | Por porção | Porções no pote | Custa | Devolve | Combina com (+50%) |
  |---|---|---|---|---|---|---|---|
  | Cheiro-verde | 10 | salgados | +12 | 50 | 360 | 600 | caldo verde, torta de frango, feijoada |
  | Canela | 12 | doces, café coado, milk-shake, chocolate quente e frapê de café | +14 | 80 | 560 | 1.120 | bolo de fubá, churros, banana split |
  | Pimenta | 17 | salgados | +20 | 50 | 600 | 1.000 | coxinha, moqueca, picanha na chapa |
  | Cravo | 21 | doces, suco de laranja, mate gelado e chocolate quente | +24 | 80 | 960 | 1.920 | pudim de leite, torta de limão, quindim |
  | Açafrão | 23 | salgados | +32 | 50 | 960 | 1.600 | bobó de camarão, bacalhoada, camarão na moranga |
  | Baunilha | 27 | doces, milk-shake, chocolate quente e frapê de café | +36 | 80 | 1.440 | 2.880 | petit gâteau, bolo de festa, torta holandesa |
  | Shoyu | 32 | salgados | +38 | 50 | 1.140 | 1.900 | yakisoba, temaki, lámen, combinado do chef |

  - Os salgados se pagam rápido; os doces demoram mais e devolvem o dobro do que custam.
  - **Bebidas**: cada tempero doce vai só nas que fazem sentido com ele, sem o extra da combinação. A limonada suíça não leva nenhum.
  - **Combinação**: em 3 pratos (o shoyu, em 4), o bônus do tempero é **metade maior** (+12 vira +18). É o que faz valer a pena escolher onde pôr.
  - **Quantidade**: com o tempero na mão, o jogador escolhe quantas porções cada clique tempera: **10, 50 ou Tudo** (o balcão
    inteiro). Clicar de novo soma, e só se gasta o que temperou. O jogo lembra a última escolha, e o cartão do balcão usa a mesma.
  - Dividir o pote entre vários balcões traz as moedas **mais cedo**, porque cada balcão recebe uma parte dos clientes (§6, **Qual
    prato**). O total que ele devolve não muda.
  - Cada balcão leva **um tempero por vez**. As porções temperadas saem primeiro, e prato novo no mesmo balcão chega sem tempero.
  - Vizinho (§12) paga o preço do cardápio e leva primeiro as porções sem tempero.
  - Enquanto há porções temperadas, o número do balcão fica **verde**.
- **Poção**: tira tempo de um prato que está no fogo. Fica guardada até ser usada.

  | Poção | Nível | Tira até | Custa |
  |---|---|---|---|
  | Ligeira | 13 | 1 h | 1.000 |
  | Apressada | 19 | 2 h | 3.500 |
  | Relâmpago | 26 | 3 h | 8.000 |

  - **Uma por prato**, e no máximo **metade do tempo total** dele. O botão já mostra quanto ela tira daquele prato.
  - O tempo ganho vira prazo: o prato estraga na mesma hora em que estragaria.
- Números em `catalog/content/supplies.ts`.

## 5. Balcão

- Cada balcão guarda **um tipo de prato** e um número de porções.
- Servir um prato pronto exige um balcão vazio **ou** com o mesmo prato (as
  porções somam).
- Porções no balcão não estragam: o prazo `freshMs` vale só para o prato
  pronto ainda no fogão.
- **Passar o mouse mostra, clicar age**, como no fogão: com o mouse em cima, o balcão mostra só números, com ícones: porções e
  preço, as temperadas e o bônus, quanto o balcão rende ao todo e quanto a comida de todos os balcões dura no movimento
  normal. O clique abre o mesmo cartão com o que dá para fazer: temperar, editar e jogar fora. No toque, tudo aparece ao tocar. Vazio, o clique abre o cartão comum do móvel.
- **Jogar fora**: o jogador pode descartar todas as porções de um balcão,
  sempre com confirmação e sem reembolso. Se com isso a nota da casa vai cair (§6), ou se é a única comida dos balcões, a confirmação avisa.
- Um balcão com porções não pode ser vendido nem guardado no baú (§8), e o último
  balcão e o último fogão ficam sempre na sala.
- **Trocar no lugar** (§8): qualquer balcão pode virar outro modelo, vazio ou não. A comida e o tempero continuam nele.
- Todo balcão guarda a mesma comida, e qualquer modelo decora igual, menos o de madeira do começo: a escolha é de gosto.

## 6. Salão: clientes, garçons e popularidade

Calculado no servidor de forma **determinística**, sempre que o jogador
sincroniza ou age (ou um vizinho pede/ajuda na lanchonete dele, §12), cobrindo o intervalo desde a última simulação (máximo de
7 dias; o que passar disso é ignorado).

- **Lugares**: uma cadeira conta como 1 lugar quando:
  - está **virada para uma mesa** que ela toca (ortogonalmente; a rotação diz
    para onde ela olha: 0 → +y, 90 → +x, 180 → −y, 270 → −x); e
  - há **passagem**: uma casa livre ao lado da cadeira ou da mesa, ligada por
    casas livres a uma casa ao lado de um balcão. Todo móvel bloqueia a
    passagem. Sem balcão, não há lugares.

  Uma mesa 1×1 aceita até 4 cadeiras (a passagem pode chegar pelas costas
  delas), e duas mesas encostadas, até 6 em volta. Cada cadeira conta uma vez.
- **Popularidade**: o quanto se fala da casa. Três coisas a aumentam, e cada uma pede algo diferente do jogador:

  | Fonte | O que pede | Quanto soma |
  |---|---|---|
  | **Nota da casa** (as estrelas) | cardápio variado | até +50%, com 5 estrelas |
  | **Decoração** | sala mobiliada e enfeitada, em qualquer estilo | 1% a cada 10 pontos: até +48% na sala 10×10 e +79% na 20×20 |
  | **Conforto da casa** | moedas, ao longo dos níveis | 5% por melhoria: até +80% |

  - As três se multiplicam: `popularidade = nota × (1 + decoração) × (1 + conforto)`. Vale 1 em uma casa simples com um prato só, e nada a deixa abaixo disso.
  - **Vale dos dois lados**: ela se divide em duas partes iguais, `√popularidade`. Uma traz **mais clientes**; a outra é a **gorjeta**: cada cliente
    deixa essas vezes as moedas e o XP do prato. Com +50%, vêm 22% mais clientes e cada um deixa 22% a mais. Assim ela também ajuda quem
    entra pouco e já vende tudo o que cozinha.
  - A gorjeta vale sobre o preço já com o tempero (§4) e arredonda por porção; o boost de XP (§7) dobra o resultado.
  - O cardápio, o cartão do balcão e o card da nota já mostram os números com a gorjeta de agora.
  - Vizinho (§12) paga o preço de base do cardápio: a gorjeta é só dos clientes do salão.
- **Nota da casa**: vai de 3 a **5 estrelas** (ex.: 4,6), e quem a dá são os clientes, **pelo cardápio**: quantos pratos **diferentes** há nos balcões. Cada degrau pede mais
  esforço que o anterior, e vale mais (`STAR_STEPS`, no catálogo):

  | Nota | Pratos diferentes | Soma na popularidade |
  |---|---|---|
  | 3 | 1 | – |
  | 3,5 | 2 | +5% |
  | **4** | 3 | +12% |
  | 4,5 | 6 | +25% |
  | **5** | 10 | +50% |

  - Entre um degrau e outro, cada prato a mais já conta: com 8, a nota chega a 4,7.
  - É uma **média do tempo atendendo**, igual em qualquer tamanho de salão: das últimas 6 horas para subir, das últimas 24 para cair. Com dez pratos, vai de 3 a 4 em
    umas **4 horas**, a 4,5 em umas 8 e a 5 em umas **17**. Com um só, cai de 5 para 4,5 em umas 7 horas e para 4 em umas 17: quem entra uma vez por dia é conhecido
    pelo que costuma servir, e não pelo que sobrou no fim da noite. Sem comida ninguém avalia, e a nota fica como estava.
  - Custa perto do que rende: de 1 a 7 pratos, o ritmo é quase o mesmo, e dez custam um pouco, até haver cozinha para eles. A escolha é do jogador.
  - No Cardápio, a aba **Para variar** mostra só os pratos que não estão no balcão nem no fogão.
  - **Nota truncada**: conta e tela usam a nota em décimos, sem arredondar para cima: 4,999 ainda é 4,9. Ela anda pelo menos 0,05 por hora, porque
    uma média sozinha nunca chegaria ao fim.
  - Vizinhos também a sobem (§12): as 5 estrelas de um valem 1 hora com o melhor cardápio, e cada sujeira limpa, 6 minutos.
  - **De 4 em diante** a casa é bem falada: a nota fica dourada na tela, conclui a missão "Casa bem falada" (§7) e conta para a visita da Aurora.
- **Decoração**: soma **pontos**, e cada 10 dão 1% de popularidade. **Todo estilo vale igual**: a peça cara nunca decora mais que a barata do mesmo tipo, e quem
  gosta de uma coleção não precisa trocá-la para acompanhar o jogo.
  - **Cada peça conta sozinha**, comprada ou trocada, até o que a sala comporta. Daí em diante a escolha é de gosto: não adianta encher a sala.

    | Peça | Pontos | Quantas contam |
    |---|---|---|
    | Cadeira | **3** | de 21 na sala 10×10 a 56 na 20×20 |
    | Mesa, balcão e fogão | **10** | 5 de cada |
    | Piso, parede e porta | **50** | uma de cada |
    | Enfeite, de chão ou de parede | **20** | o lado da sala menos 4: de 6 a 16 |

  - **As peças simples do começo não contam**, em nenhuma cor (só o vaso de planta conta, como qualquer enfeite). Trocá-las é a primeira melhora da sala.
  - **Conjuntos**: 2 ou 3 enfeites que contam uma historinha juntos (estante + luminária = "Cantinho da leitura") valem **mais um enfeite**, uma vez, dentro
    do mesmo limite. Lista em `catalog/content/decor-sets.ts`.
  - **Peça de evento** (§8): enquanto ele dura, cada peça diferente soma mais 20 pontos **além dos limites**. Depois, conta como as outras.
  - **Troféu** (§8): cada um diferente soma 20 pontos **além dos limites**, sempre.
  - A loja mostra os pontos de toda peça, para dar para comparar. O número fica apagado quando a sala já tem todas as que contam, e os detalhes dizem isso. A troca e o
    provador (§8) mostram quanto a sala ganha ou perde.
  - Na cena, quanto mais bonita a sala, mais gente termina de comer com corações e às vezes a elogia. É só enfeite, não paga nada.
- **Conforto da casa**: em Melhorias, na loja, melhorias compradas em ordem (`COMFORT_LEVELS`), cada uma com a sua figura. Cada uma vale para a casa toda, com qualquer
  estilo de móvel, e soma o mesmo: 5%. É a progressão da casa depois de mobiliada, e continua no mesmo passo em níveis novos: o jogo não tem fim. A aba mostra as
  próximas quatro e as que a casa já tem.

  | Conforto | Libera no nível | Preço | Soma, ao todo |
  |---|---|---|---|
  | Guardanapo de pano | 12 | 40.000 | +5% |
  | Rampa e cardápio em braile | 15 | 100.000 | +10% |
  | Ventilador de teto | 18 | 200.000 | +15% |
  | Wi-Fi grátis | 20 | 300.000 | +20% |
  | Assentos macios | 25 | 600.000 | +25% |
  | Ar-condicionado | 28 | 900.000 | +30% |
  | Som ambiente | 31 | 1.200.000 | +35% |
  | Tomada em toda mesa | 34 | 1.500.000 | +40% |
  | Cantinho das crianças | 37 | 1.900.000 | +45% |
  | Banheiro de novela | 40 | 3.500.000 | +50% |
  | Conforto de hotel | 43 | 4.200.000 | +55% |
  | Cafezinho de cortesia | 46 | 5.000.000 | +60% |
  | Música ao vivo | 49 | 5.900.000 | +65% |
  | Reserva de mesa | 52 | 6.800.000 | +70% |
  | Manobrista | 55 | 7.800.000 | +75% |
  | Tapete vermelho | 58 | 9.000.000 | +80% |

  - **É o que mais aumenta a renda** depois da sala mobiliada: quem nunca compra leva uns 30% mais dias para subir. Por isso o jogo chama
    para ele: duas missões (§7), a janela do nível que libera cada melhoria e o card da nota, que diz qual está à venda.
- **Garçons**: cada um cuida de **7 lugares**. Cadeira além disso não traz
  ninguém, e a tela avisa.
- **Fluxo** (clientes/hora) = `lugares com garçom × 5 × √popularidade × inauguração`, com `lugares com garçom = min(lugares, garçons × 7)`, no máximo 56.
  O limite é de lugares, não de clientes: por isso a popularidade conta sempre, e uma sala bonita não precisa ser lotada.
- **Sem comida no balcão, ninguém vem.** A lanchonete fica sempre aberta, e o custo de deixar a comida acabar é só não vender: ninguém sai com fome nem
  avalia mal. A porta mostra "Já volto", e os clientes voltam assim que houver comida.
- Simulação em passos de 1 minuto, com acumulador fracionário persistido. Cada cliente que chega consome 1 porção de algum balcão (veja **Qual prato**) e
  paga `pricePerServing`, mais o bônus do tempero (§4) e a gorjeta.
- **Qual prato**: qualquer balcão com comida tem a mesma chance, por uma conta
  determinística do minuto da chegada. A quantidade de porções não pesa: um balcão com
  poucas esvazia logo e fica livre.
- **Inauguração**: a rua vem conhecer a casa, e o movimento é maior até o **900º cliente** (perto do nível 8). A descida é aos poucos, para a sala não parecer vazia de
  repente e nenhum nível demorar muito mais que o anterior. O **primeiro de todos espera na porta** até haver comida: entra em até 1 min depois do primeiro prato servido.

  | Até o cliente | 20 | 40 | 100 | 250 | 500 | 900 |
  |---|---|---|---|---|---|---|
  | Movimento | 2,5× | 2× | 1,6× | 1,4× | 1,25× | 1,1× |

- **Visita da Aurora**: quem passa **6 horas atendendo com 4 estrelas ou mais** recebe a Aurora, que come como qualquer
  cliente e deixa **1 Diamante**. Números em `catalog/content/star-visit.ts`.
  - As horas contam com o jogador fora. Voltam a zero quando a nota cai de 4; sem comida ou sem lugares (no meio de uma reforma), só param de contar.
  - **Visita garantida não se perde**: depois das 6 horas, a nota pode cair. Ela espera o jogador estar na
    tela, com alguém comendo. Só então a contagem recomeça.
  - **No máximo uma a cada 3 dias**. Garantida antes disso, ela espera a data.
  - Um aviso comemora a chegada, e ela diz por que veio. No modo de edição a sala está vazia: o Diamante entra na hora, só com o aviso.
- Garçons são contratados com moedas: preço `2.000 × (garçons atuais)²`. O 1º vem
  com a casa; do 2º ao 8º, liberam nos níveis 3, 7, 12, 17, 25, 30 e 39. Quem já tinha mais do que o nível permite fica com eles.
- O navegador mostra clientes e garçons andando de forma **cosmética**: a
  cada sincronização, encena os clientes que o servidor simulou (até 8 por vez). O cliente chega de carro (ou
  a pé), abre a porta, senta e pede o prato; o garçom busca no balcão, leva à mesa, o
  cliente come, sai pela porta e vai embora de táxi, carro de aplicativo, lotação ou a pé. Quem espera condução faz fila na
  faixa amarela, virado para a rua: até 2 dividem um carro, com mais gente vem uma lotação que leva todos, e com a
  faixa cheia (6 pessoas) quem sai vai a pé. Sem garçom ou
  sem cliente simulado, ninguém aparece. A animação nunca altera estado.
- **Cada pessoa tem nome e personalidade**: são 32 clientes e 8 garçons
  (quem é cada um: [characters.md](characters.md)). O garçom contratado tem sempre a mesma
  cara, na cena e na aba "Equipe" da loja. Nenhum cliente está em dois lugares ao mesmo
  tempo, e os 4 últimos que vieram dão a vez a outros. Passar o mouse mostra o nome. O personagem de um
  jogador (§12) pode ter um cliente igual na sala: a plaquinha com o nome diz quem é o jogador.
- **Amigos andam juntos** (quem tem uma história em comum que não seja rixa):
  - **Chegam juntos**: com mais um cliente servido para entrar, há 35% de chance de ele ser um
    amigo de quem está chegando, no mesmo carro ou a pé.
  - **Sentam juntos**: na mesma mesa, se houver lugar, ou na mais próxima (até 3 quadrados).
  - **Esperam um pelo outro**: quem já comeu e pagou fica até 20 s fazendo companhia, só se sobrar lugar no salão.
  - **Conversam**: dois amigos à mesa puxam assunto antes do papo geral, uma vez por visita.
- **De frente para nós**: havendo escolha, a pessoa senta numa cadeira virada para a câmera. Ficar na mesa do amigo vem antes.
- **O prato atrai seus fãs**: cada cliente tem 3 favoritos (um até o nível 8, um do 9
  ao 19, um do 20 em diante; alguns têm um 4º, do 30 em diante), e cada prato tem de 1 a 3 fãs. Quando um prato é
  vendido, quem gosta dele tem **3 vezes** mais chance de ser quem aparece para comer.
  É só uma preferência: todos comem de tudo.
- **Conversas**: ao chegar, ao comer ou, depois dos 20 primeiros clientes da casa, ao ver que só há um prato no balcão, a pessoa às vezes solta
  uma fala própria. Quem está no salão também conversa: papo geral, histórias
  de amigos e rixas de brincadeira (balão vermelho), entre clientes, garçons
  ou os dois. Aparece **um balão por vez** no salão, e uma conversa só volta depois de
  8 min. Quem está conversando termina antes de ir embora.
  - **Com quem está perto**: quase sempre na mesma mesa. Sem ninguém nela, com a cadeira ao lado (até 2,5 quadrados) ou, entre
    quem tem história em comum, com a mesa vizinha (até 4,5). O garçom conversa com quem está ao lado dele.
  - **De longe**, só de vez em quando e só quem fala alto: Caíque, Dudu, Renata e Zuleide. Quem se despede agradece
    ao garçom mais próximo, mesmo do outro lado da sala.
  - **Na fila do carro**, na calçada, quem espera conversa entre si, com assuntos só de lá.
- **Dona Teresa (católica) e Dalva (umbandista) são amigas**: de vez em quando
  uma pergunta da missa, a outra da gira, sempre com carinho e respeito. É
  uma conversa especial (no máximo uma a cada 25 min com o jogo aberto).
  Quando uma está no salão, há 40% de chance de o próximo cliente ser a outra: elas saem
  da missa e da gira em horários parecidos. Fé, origem e religião nunca
  são motivo de rixa nem de piada, e não são a única coisa que define alguém.
- **A Renata saiu calada?** Ela sempre tem novidade. Se for embora sem dizer nada, quem ficou cochicha que vem bomba por
  aí, em um balão menor e em itálico. Nunca na frente dela, e no máximo uma vez a cada 25 min.
- **Agradecimentos**: ao terminar de comer, a pessoa às vezes agradece e um
  garçom responde. Dona Teresa abençoa ("Que Deus esteja com vocês!") e Dalva
  deseja axé ou saúda com "Saravá"; os garçons respondem às duas com o mesmo
  carinho, cada uma na sua fé.
- **Falas de evento**: enquanto um evento (§8) dura, o elenco também fala dele: ao chegar, ao comer, nas conversas e, principalmente, na
  despedida ("Feliz Natal!"). Elas se misturam às de sempre, sem mais balões na tela, e somem no fim do evento.
- **Seu Osvaldo vem de bicicleta**: deixa a Filomena parada perto da porta e
  volta pedalando.
- Personagens, favoritos e conversas são cosméticos: não mudam fluxo, vendas, preço nem
  a nota da casa. A visita da Aurora também não: ela é um dos clientes já simulados, e só traz o Diamante.
- **O pagamento aparece quando o cliente termina de comer**: as moedas e o XP
  sobem da cabeça dele e só então entram no saldo e na barra da tela (até lá,
  a tela também não deixa gastar esse dinheiro). O servidor já creditou a
  venda na sincronização. Abrir a edição soma na hora o que falta pagar.
- **Só a ausência longa vira aviso**: quando a sincronização traz mais clientes
  do que a cena encena, um aviso curto resume as vendas dos demais, que entram
  no saldo na hora.
- A tela **explica os números que não são óbvios**: passar o mouse ou tocar na
  nota da casa abre um card curto, sem fórmulas, em duas partes. A da nota diz quantos pratos diferentes há no balcão, a que nota isso leva e quanto falta para a
  visita da Aurora. A dos clientes por hora mostra os lugares (e quantos têm garçom), a popularidade com as suas três fontes, a
  gorjeta e o que ainda falta para a decoração ficar completa. Os tempos da cozinha ficam no relógio (§4). O de XP só diz quanto falta para o próximo nível; clicar abre a janela de níveis (§7).
  O de Moedas e o de Diamantes, uma frase com a principal forma de ganhar; clicar num móvel diz o que ele faz (cadeira que não conta como
  lugar aparece em vermelho).

## 7. Progressão

- XP vem de **vender**: cada cliente que come uma porção dá o XP do prato
  (`xpPerServing`), vezes a gorjeta (§6). O XP é escolhido prato a prato: perto de **nível + 5**, com no mínimo 10,
  mais nos especiais, que rendem poucas porções, uns 25% menos nos para render (do nível 16 em diante; a queda começa aos poucos no 11), e variando para cima ou para baixo conforme o preço (§4). Em cada estilo a subida é gradual, sem
  limite fixo: um prato pode fugir da curva quando isso faz sentido para ele. Vale inclusive com o jogador offline. Missões também
  dão XP. Cozinhar e pôr no balcão não dá XP: prato encalhado não conta.
- Vizinhos também dão XP, com limites (§12): comer na lanchonete de um
  vizinho, ajudar na limpeza e dar 5 estrelas. Cresce com o nível de quem ganha.
- **Boost de XP**: na Loja, em Despensa. As próximas porções vendidas no salão dão o dobro de XP, até com o jogador
  offline.

  | Pacote | Porções | Preço | Libera no nível |
  |---|---|---|---|
  | Pequeno | `15 × nível` | 3 Diamantes | 3 |
  | Grande | `30 × nível` | 5 Diamantes | 8 |

  - **Conta porções, não horas**: sem vendas ele espera, e quem entra pouco aproveita tanto quanto quem entra muito.
  - **Um pacote por dia**, de qualquer tamanho; o dia vira às 4 h, como no cartão. Comprar antes de acabar soma às porções que faltam.
  - Se as porções que faltam não cobrem todas as vendas de uma ausência, valem primeiro para os pratos que dão mais XP.
  - Não dobra o XP de missões nem o de vizinhos (§12), que têm limite próprio.
  - Enquanto dura, a barra de XP mostra "2× XP", e a janela de níveis, quantas porções faltam.
- XP total para alcançar o nível N = `80 × (N² − 1) + 100 × max(0, N − 4)³`;
  não há nível máximo. Os 4 primeiros níveis passam rápido; depois a curva
  acompanha o salão, que cresce muito.
- Subir de nível dá moedas (`500 × N` até o nível 10 e `50 × N²` depois), 1 Diamante (3 a cada 5 níveis) e libera receitas,
  móveis, superfícies, garçons, ampliações e conforto da casa. Um nível que ainda não tem novidade dá só a recompensa; o que for
  criado para ele depois fica liberado na hora para quem já passou.
- **Poucas novidades por nível**: cerca de 4 em média, somando pratos, loja (temperos e poções também), vaga de
  garçom, ampliação, conforto da casa, nível de fogão, boost de XP e a conversa com os vizinhos. Um nível pode ter mais quando fizer sentido, se os vizinhos
  compensarem: o teste de `level-unlocks` olha a média de 5 níveis seguidos (até 4,8). Duas ou mais peças da
  mesma coleção (§8) que liberam juntas contam como uma novidade só nessa conta, mas aparecem uma a uma na tela.
- **Parabéns**: ao subir de nível, uma janela mostra o nível novo, a recompensa
  e tudo o que liberou no cardápio e na loja, cada item com a sua figura e o seu nome; os pratos, também com a descrição. Vários níveis de uma vez (ex.: de volta depois da noite)
  viram uma janela só. Ela espera o jogador fechar o que estiver aberto. Na
  loja, o que o nível atual liberou leva o selo "Novo".
- **Janela de níveis**: passar o mouse na barra de XP mostra só quanto falta; clicar abre uma janela com a
  recompensa e tudo o que cada nível libera, do 2 até o próximo. Ela já abre no próximo, que aparece
  **bloqueado** (cinza, com cadeado) e com quanto XP falta. O que vem depois dele não aparece.
- **Uma mecânica nova por nível** no começo, para o jogo ensinar aos poucos:

  | Nível | Novidade |
  |---|---|
  | 1 | cozinhar, servir em dois balcões, cadeiras |
  | 2 | terceiro balcão (três pratos à venda); decoração; pratos que esperam o jogador voltar; cardápio variado e a nota da casa (§6) |
  | 3 | segundo garçom; boost de XP na Loja |
  | 4 | terceiro fogão |
  | 5 | pratos para a noite; escrever cartinhas e falar na lanchonete dos vizinhos (§12) |
  | 6 | primeira ampliação |
  | 7 | terceiro garçom |
  | 10 | temperos, e a Despensa na barra (§4) |
  | 12 | conforto da casa (§6) |
  | 13 | poções (§4) |

- **Missões** são o roteiro desse aprendizado: até **3 em andamento**
  (`MISSION_SLOTS`), abertas na ordem do catálogo. Concluir uma já abre a
  próxima, mesmo antes do resgate. Cada uma pede o próximo passo útil e explica por que ele ajuda.
  Nenhuma pede algo que o jogador ainda não possa ter liberado.
- **Tutorial**: no nível 1 a tela só mostra o que o passo pede, para não dar brecha a erro, e vai abrindo aos poucos:

  | Etapa | Até quando | Barra | Cardápio | Loja |
  |---|---|---|---|---|
  | Café | resgatar "O primeiro café" | Cardápio | só o café coado | – |
  | Primeiro cliente | alguém comer e pagar na tela | Cardápio e Missões | café e pão de queijo | – |
  | Inauguração | nível 2 | Cardápio, Loja e Missões (e Decorar, se o baú tiver algo) | café e pão de queijo | só cadeiras |
  | Livre | sempre | tudo | tudo o que o nível libera | tudo |

  - **A Loja espera o primeiro cliente**: comprar um móvel esvazia a sala, e o jogador perderia o momento em que alguém chega, come e paga.
  - As missões do nível 1 e o café todo vendido somam o XP do nível 2: dá uns 10 min, com uma pequena espera no fim.
  - **Não dá para pular**: um iniciante poderia tocar no atalho sem querer e perder o aprendizado.
  - Os móveis do começo não se movem, guardam nem vendem até o nível 2; só as cadeiras, que a missão manda comprar.
  - É só a tela que esconde: o servidor aceita tudo o que o nível permite.
  - **"Tem para todo gosto"** (nível 2) pede 3 pratos diferentes no balcão ao mesmo tempo e ensina que variar melhora a nota da casa (§6). Vem antes do
    misto quente, que ocupa um fogão por 1 hora.
- **A primeira missão fica sozinha até o resgate**: o jogador novo aprende a
  cozinhar e a resgatar antes de ter escolhas. Da segunda em diante há missões
  de espera ("Sirva 10 clientes"), e as outras dão o que fazer enquanto isso.
- **A fila para na missão que o nível ainda não permite**, sem pular para as
  seguintes: às vezes há só 1 ou 2 abertas, em geral junto de um "Chegue ao
  nível N". Se não houver nenhuma outra, ela abre assim mesmo e o guia diz
  quanto XP falta.
- A próxima missão é sempre a primeira ainda não concluída; quem já passou de um
  ponto onde entrou missão nova também a recebe. O progresso conta **tudo o
  que o jogador fez desde o começo**, também antes de ela abrir: pode abrir
  pela metade ou já concluída ("alcançar nível", "ampliar", "ter lugares", "ter pratos no balcão" e "chegar a um conforto" olham o estado
  atual). O que vem com a lanchonete não conta, e vender ou guardar um móvel não desconta
  a compra. **Missão de cadeira pede lugares** ("Chegue a 8 lugares"), já com os do começo: cadeira longe da mesa ou virada para o
  lado errado não conta (§6), e o guia aponta para ela antes de mandar comprar outra. Recompensa é resgatada manualmente, uma a uma ou com "Resgatar tudo".
- **Guia na tela**: um cartão explica uma missão só e o próximo passo ("Toque
  no fogão: Moer os grãos"), com um atalho para o lugar certo. É a primeira em
  que há algo a fazer agora: a que só espera clientes não esconde a próxima
  lição. Se todas esperam, há fogão vazio e a comida do balcão dura menos de 15 min, ele sugere um prato rápido que caiba em algum balcão.
  As outras aparecem só com nome e progresso. Prato pronto sem
  balcão livre passa na frente de tudo: do nível 2 em diante, com moedas, o guia manda comprar mais um, até haver 2 a mais que os fogões. Até o terceiro
  fogão, um balão também aponta o alvo na cena e o botão certo da barra
  pulsa; depois fica só o cartão, e o botão Despensa pulsa quando o passo é pegar algo lá.

- **Depois das lições**: as missões até "Cozinha abastecida" (`LESSONS`) ensinam o jogo. Até
  terminá-las, o painel de Missões mostra só elas. Daí em diante o guia sai da tela (só volta em
  missão que ensina uma mecânica nova e abre mesmo com as 3 vagas ocupadas: "Equipe afinada", contratar o terceiro garçom, no nível 7, "Toque de tempero", temperar 30 porções, no nível 10, "Casa confortável", comprar a primeira melhoria de conforto, no 12, e "Pressa na cozinha", usar uma poção, no 13), as
  missões restantes viram metas longas, sem prazo, e o painel ganha duas seções:

  | Seção | O que tem |
  |---|---|
  | **Hoje** | os 3 desafios do dia e a raspadinha |
  | **Mais** | missões especiais, a meta com prazo e as metas longas |

  A primeira das metas longas, "Casa bem falada" (servir um cliente com a nota em 4 ou mais; 2 Diamantes), pede 3 pratos
  diferentes no balcão por algumas horas (§6). Depois do nível 20, "Nota máxima" pede as 5 estrelas e paga 5 Diamantes.

  O número vermelho em cada seção (e no botão da barra) conta o que há para resgatar. Só um
  ponto quer dizer novidade ainda não vista.
- **Desafios do dia**: um fácil, um médio e um difícil, sorteados para cada jogador. Os três são de temas diferentes
  (clientes, cardápio, capricho, vizinhança, movimento) e evitam os dos dois dias anteriores.

  | Tamanho | Esforço | Prêmio |
  |---|---|---|
  | Fácil | ~1 h de salão cheio; prato pedido fica pronto em até 30 min, para caber em uma visita só | `100 × nível` moedas |
  | Médio | ~4 h; pratos de até 4 h, então pode pedir uma volta no mesmo dia | `200 × nível` moedas |
  | Difícil | ~10 h, com mais de uma visita; pratos de até 8 h | `300 × nível` moedas |

- **Meta com prazo**: uma por vez, de 4 a 7 dias inteiros além do dia em que surge. Pede ~20 h de salão cheio, muitas
  horas de fogão, visitar vizinhos em 4 dias diferentes, uma compra de luxo, 5 peças de uma coleção ou servir com o cardápio variado. Paga `1.000 × nível` moedas e 5 Diamantes. A próxima surge 2 dias depois do prazo da
  anterior, mesmo que esta tenha sido concluída antes.
  - A compra só pede o que o jogador ainda não tem e já liberou, entre `2.000 × nível` e `15.000 × nível` moedas; o bônus em
    moedas é no máximo 1/4 do preço, para não valer a pena comprar e revender.
  - A coleção sorteada é uma de que ainda faltam pelo menos 2 das 5 peças, contando sala e baú.
- **Missões especiais**: lançadas à mão no catálogo (`content/special-challenges.ts`), com início e fim iguais para todos
  e tamanho conforme o nível. Podem aparecer junto com a meta com prazo.
- **Regras comuns aos desafios e metas**:
  - O tamanho segue o nível, e não o salão real: tirar cadeiras não facilita. Meta e prêmio ficam fixos desde o sorteio.
  - Só conta o que acontece depois que o desafio abre (as missões contam desde o começo). A exceção é "Sala com
    estilo", que olha o que o jogador já tem, na sala ou no baú: nenhum desafio obriga a mudar a sala.
  - "Pratos diferentes" no fogão só conta os de 1 h ou mais, e visitar vizinhos conta no máximo 1 vez por dia.
  - Nada pede o impossível: só pratos liberados, e visitas só quando há vizinhos.
  - Nos de ganhar moedas com os clientes, o bônus do tempero (§4) conta.
  - O dia vira às 4 h, como na raspadinha, mas a troca só acontece quando o jogador entra: o que o salão vendeu
    na ausência ainda conta para os antigos. Depois do prazo, só essas vendas contam, e não visitas a vizinhos.
  - Perder o prazo não tira nada. Prêmio concluído espera o resgate para sempre.
  - Os de cardápio variado contam os clientes atendidos com 3 a 6 pratos diferentes no balcão, conforme o tamanho.
  - Não dão XP: ele controla o ritmo dos níveis.

- **Raspadinha**: um cartão de 7 casas; raspa-se uma por dia, com o dedo ou o mouse, e ela mostra o que pagou. Não há
  sorte: o prêmio de cada dia é fixo e sobe até o último. A casa fechada mostra só se há Diamantes embaixo ou apenas moedas.

  | Dia | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
  |---|---|---|---|---|---|---|---|
  | Moedas (× base do cartão) | 0,75 | 0,85 | 0,95 | 1,05 | 1,15 | 1,25 | 4 |
  | Diamantes | 0 | 0 | 1 | 0 | 1 | 2 | 5 |

  Cada cartão completo faz o próximo pagar mais **moedas**, até o 5º; daí em diante todos pagam como o 5º. A base é de 250, 300, 350, 400 e
  `450 × nível`. Os **Diamantes são sempre 9 por cartão**: eles são escassos, e o preço das coisas em Diamantes não sobe com o nível.

  - **Um dia de folga não muda nada**: o cartão espera. Faltar **dois dias seguidos** recomeça o cartão, no dia 1. O que já foi pago
    fica, e o cartão não cai de valor: quem estava no 4º recomeça o 4º. Faltar depois de completar um não custa nada.
  - O cartão não segue a semana: começa no dia em que se raspa a primeira casa, e o próximo vem logo no dia seguinte ao 7º.
  - O dia vira às **4 h da manhã** (horário de Brasília), para a madrugada
    contar como o mesmo dia.
  - Não dá XP: ele controla o ritmo dos níveis.
  - Do nível 2 em diante, enquanto a do dia espera, tem um botão próprio no canto inferior esquerdo e abre sozinha, depois dos
    parabéns de nível. Raspada, o botão some até o dia seguinte, e o cartão continua em Missões.

## 8. Lanchonete: layout, decoração e ampliação

- Grade quadrada isométrica, começa 10×10 e amplia até 20×20 (catálogo
  `EXPANSIONS`, cada tier pede nível e moedas; o último, também Diamantes). Ampliar mantém os móveis
  nas mesmas coordenadas: o canto do fundo fica parado e a sala avança 2 tiles
  nos dois lados da frente, sobre o jardim. O terreno de 20×20 é seu desde o
  começo, então a cidade em volta não muda.

  | Sala | Libera no nível | Preço |
  |---|---|---|
  | 12×12 | 6 | 10.000 |
  | 14×14 | 10 | 50.000 |
  | 16×16 | 15 | 250.000 |
  | 18×18 | 22 | 900.000 |
  | 20×20 | 32 | 4.000.000 e 30 Diamantes |

  Cada sala chega antes dos garçons que vão enchê-la (§6): mesmo com a equipe completa, sobra uns 24% de chão na 20×20. Quem já tinha uma sala
  maior do que o nível permite fica com ela.
- **Câmera ao abrir**: até a 12×12, a sala aparece inteira (no celular, quase). Nas maiores, os móveis não encolhem: a frente e os lados
  podem ficar fora da tela, e o fundo sempre aparece. O zoom que o jogador escolhe fica lembrado no navegador. Logo depois de uma
  ampliação, a sala nova aparece inteira.
- **Ampliação à vista**: do nível que a libera até a compra, o terreno que ela ocuparia aparece pontilhado nos dois
  lados da frente, com uma seta em cada um. Clicar ali abre a confirmação, com o tamanho e o preço. Sem saldo, a marca
  fica apagada. Some na edição e não aparece para visitantes. A aba Ampliação da loja continua valendo, e
  mostra o preço da próxima sala antes do nível dela, para dar tempo de guardar.
- Móveis ocupam `width × depth` tiles; rotações de 90° trocam as dimensões.
  Não podem sair da grade nem se sobrepor.
- **Enfeites de parede** (quadros, relógios, espelhos, prateleiras, janela) ficam
  pendurados nas duas paredes do fundo, em 1 ou 2 casas de parede. Não ocupam o
  chão nem bloqueiam a passagem: pode haver um fogão ou uma mesa embaixo. Só não
  podem se sobrepor nem cobrir a porta. Contam como enfeites (§6) e para a missão
  de decorar. Como não gastam piso, custam mais que os de chão. Girar troca de parede, e arrastar passa de uma para a outra.
- Modo edição: comprar e posicionar, mover, girar, guardar, vender. Entra-se nele pelo botão
  **Decorar** da barra ou pelo próprio móvel ("Editar móvel", também no cardápio e no painel do fogão). Para mexer em uma peça só, sem
  entrar na edição, há o menu do botão direito. Mover e girar são grátis e podem ser desfeitos enquanto a edição está
  aberta; compra, venda e baú não.
  - **Mouse:** arrastar move, clique seleciona, botão direito gira. Atalhos:
    `R` gira, `G` guarda, `Delete` vende, `Ctrl+Z` desfaz, `Esc` volta um passo.
  - Nada flutua sobre a sala: os botões ficam na barra de baixo. Com um móvel selecionado são Girar e Guardar
    (e Vender, só no toque); sem nenhum, Loja e Baú.
  - **Botão direito fora da edição:** abre o menu do móvel, em ícones com o nome embaixo: mover, girar, guardar e vender, sempre nessa ordem,
    e o que o muda (trocar, evoluir o fogão, jogar a comida fora). Só tem o que o clique não faz na hora: cozinhar, servir, limpar e temperar são do clique. É um atalho:
    tudo o que está nele também se faz pelo clique ou toque.
  - **Mouse em cima, fora da edição:** uma etiqueta com o nome do móvel, de quem veio o presente e, na cadeira, só o
    problema de quando ela não conta como lugar. O clique abre o cartão: lugares da mesa, pontos de decoração e, em frase, só o que dá para mudar. Em cima de uma pessoa, só o nome dela:
    o móvel atrás e a cadeira onde ela senta ficam quietos, menos fogão e balcão.
  - **Toque:** tocar seleciona e arrastar o selecionado move; arrastar fora
    dele move a câmera.
  - Soltar onde não cabe devolve o móvel ao lugar de antes.
  - **Compra-se uma peça por vez**: depois de cada uma a mão fica vazia, e a barra oferece "Comprar outra", com o preço. O que sai do baú
    continua com outro igual na mão até acabar.
  - Cadeira encostada numa mesa se vira sozinha para ela, a não ser que o
    jogador a tenha girado enquanto a posiciona.
  - O piso sob cada cadeira mostra se ela conta como lugar (verde) ou não
    (vermelho), já contando com o móvel na mão. A cadeira na mão segue as mesmas cores, e o móvel inteiro
    fica avermelhado onde não cabe: a barra não repete isso em texto. O salão fica vazio e em
    pausa (só visual) durante a edição.
- **Quantos cabem**: a loja só vende o que ainda cabe na sala. Vale o que está nela, **nunca o que está no baú**, para dar para guardar coleções inteiras.

  | Peça | Limite na sala |
  |---|---|
  | Cadeira | os lugares que a equipe atende (§6) e mais 7: de 14, com um garçom, a 63, com oito |
  | Mesa | metade das cadeiras |
  | Fogão | 20 |
  | Balcão | 30 |
  | Enfeites | sem limite |

  - Cadeira além do que os garçons atendem é permitida até ali, com um aviso na barra antes da compra: às vezes ela só completa uma mesa.
  - Quem já passou do limite não perde nada: só não põe mais.
- **Trocar com o baú**: soltar uma cadeira nova em cima de outra, de outro modelo ou cor, troca as duas: a antiga vai para o baú, e a nova fica virada para o mesmo lado. Vale também para mesas,
  para peça comprada ou do baú. Com a sala cheia, uma coleção guardada volta assim.
- **Trocar no lugar**: mesa, cadeira, balcão e fogão viram outro modelo ou outra cor onde estão, **um só ou todos os iguais de uma vez**. Custa o preço do novo
  menos metade do atual, como vender e comprar; se der menos que zero, o jogador recebe a diferença. Está no clique do móvel e no menu do botão direito.
- **Ver na sala** (o provador): da troca e da loja de pisos, paredes e portas, mostra a própria sala com a mudança antes de pagar. Só na tela de quem
  olha; uma barra diz o que está sendo mostrado, com o botão de comprar e o de voltar.
- **Baú**: guarda de graça, sem limite e desde o nível 1, qualquer móvel ou enfeite
  de parede que o jogador não queira na sala. Não é um móvel: abre pela barra
  de edição (Decorar), em uma janela própria, e não ocupa piso. O que está
  guardado não conta como lugar nem decoração. Colocar de volta é grátis, não exige
  nível e não conta para missões. Como na venda, fogão e balcão precisam estar vazios, e o
  último de cada fica na sala. Também se vende direto do baú, uma peça ou todas as iguais, pela mesma metade
  do preço (§3). O que se ganha de presente (§12) chega por ele, e não se vende.
- **Troféus**: as peças mais raras, com **borda dourada**, que engrossa com o mouse em cima. O jogo os dá a pouquíssimas lanchonetes: a loja não vende, e vizinho não pode dar. Por
  enquanto chegam como presente (§12), entregues à mão. Não se vendem **nem se jogam fora**: só vão para a sala ou para o baú. Cada troféu
  diferente na sala soma 20 pontos de decoração **além do limite** (§6). Lista em `catalog/content/trophies.ts`.
- Balcão extra libera no nível 2, junto com o terceiro prato, e fogão extra no nível 4: antes disso, o
  que aumenta a renda são lugares, decoração e o segundo garçom (§7).
- Piso, parede e porta são estilos globais da lanchonete, comprados uma vez e
  trocados à vontade entre os já comprados. Todos começam com o piso de madeira e a parede
  creme; qualquer outro decora igual (§6), e o preço é só pelo visual. Até o nível 20
  são baratos, porque as moedas vão para fogões e ampliações; depois, cada um custa até metade do que o nível dele rende.
- **Cores**: a cadeira e a mesa de madeira, as cadeiras de plástico e estofada, nove pisos e onze paredes vêm em mais de uma cor. É um card só na loja, com uma bolinha por cor, e
  o nível e o preço são os mesmos. Piso e parede se compram **uma cor de
  cada vez**: a primeira pelo preço cheio, as outras por 20% dele. Cor comprada fica para sempre, e trocar entre elas é grátis. Outra cor não conta como
  piso ou parede nova para missões. A loja não explica o desconto: o jogador percebe pelo preço. A cor da cadeira e da mesa
  se escolhe na compra: para ter outra, é preciso trocar a peça, como por qualquer outro modelo. A madeira já vem em cinco cores no nível 1. Enfeite não tem cores.
- **Porta**: é a primeira coisa que o cliente vê, e não ocupa piso. Todos começam
  com a porta simples; os outros modelos liberam a partir do nível 5, e
  a de gala é paga em Diamantes.
- **Loja**: 7 seções, e mais uma no topo enquanto houver evento (abaixo). **Melhorias** (equipe, ampliação, conforto) junta o que se compra em ordem, vale para a casa toda e não vai para
  a sala. Cozinha (fogões, balcões), Mesas e cadeiras, Enfeites (de chão, de parede), Pisos e paredes (pisos, paredes, portas) e Despensa (temperos, poções, boost de XP), que
  junta o que se gasta, também se dividem em abas; Coleções não tem tipos.
  A loja abre onde o jogador pediu ou o cartão da missão manda, depois em uma novidade que ele ainda não viu e, sem nenhuma, onde ele estava da última vez. Uma seção abre na aba que a missão pede,
  depois na que tem novidade e, sem nenhuma das duas, na primeira. A bolinha de novidade some quando a aba é aberta; o selo "Novo" da peça fica até o próximo nível.
- **Coleções**: quase toda peça da loja é de uma coleção, desenhada para ficar bem junto das
  outras. Servem para achar o que combina, para planejar e para o desafio "Sala com estilo" (§7). **Não dão vantagem**: todas decoram igual (§6), e misturar
  é livre. Em Coleções, a loja abre em uma galeria: a foto de uma sala montada, o nível em que ela libera e quantas peças o jogador já tem
  (na sala ou no baú; cores e fogões evoluídos contam como a mesma peça). Primeiro as que ele começou, depois as outras já
  liberadas. **Uma coleção libera junto com a sua primeira peça.** Das trancadas, só a próxima aparece, em cinza e sem abrir. A loja mostra as peças por tipo ou por coleção. **Por tipo**, só o que já liberou, o que o
  jogador já comprou e a próxima novidade daquele tipo, mesmo que falte mais de um nível (o cardápio
  faz igual, com os pratos do próximo nível). O mais novo vem primeiro, e o que falta liberar, por último. **Por coleção**, todas as peças da que estiver aberta, para planejar.
- **Uma coleção não precisa ter peça de todo tipo**, só mesa, cadeira, decoração, piso e parede. Uma peça pode ter visual
  próprio e ser **avulsa**: estante, aquário, fogão simples, fogão esmaltado, os pisos colmeia e mosaico de flores
  e a parede de painel ripado.
- **Cada coleção aparece aos poucos**, no máximo 2 peças por nível: a mesa e a cadeira chegam juntas, e as
  peças mais ricas, no fim. As coleções se sobrepõem, para sempre haver mais de uma crescendo.

  | Coleção | Estilo | Peças novas nos níveis |
  |---|---|---|
  | Caseira | madeira clara, verde-sálvia e creme | 1 a 24 |
  | Moderna | MDF claro, plástico e linhas retas, como um apartamento novo: a mais barata | 1 a 6 |
  | Bistrô | veludo, mesinhas de mármore e latão | 8 a 22 |
  | Retrô | turquesa, creme e cromado | 2 a 27 |
  | Industrial | ferro preto, madeira bruta e tijolo | 9 a 20 |
  | Indiana | madeira entalhada, latão, açafrão, magenta e índigo | 18 a 24 |
  | Clássica | mogno, veludo, mármore e ouro, como um palácio: a mais rica | 21 a 42 |
  | Gala | azul-marinho, dourado e mármore | 22 a 30 |
  | Jardim | ferro branco, vime, flores e muito verde | 28 a 33 |

  **Reformar a sala inteira custa de um a dois níveis de moedas** em qualquer coleção, na época em que ela libera: o que se compra às dezenas (cadeira, mesa,
  balcão, fogão) é barato até nas mais ricas, e o que se compra uma vez pode custar mais.

  Todas as peças estão na loja, com a arte definitiva. Peça nova só entra na loja com
  a arte pronta; até lá, espera em `catalog/content/awaiting-art.ts`.

- **Coleções de evento**: peças à venda só enquanto um evento dura, seja uma data conhecida (Natal) ou algo que
  inventarmos na hora. Têm início e fim iguais para todos, e quem comprou fica com a peça para sempre.
  - **Onde**: em um lugar só, que some com o evento: a primeira seção da loja, com o prazo à vista, e o símbolo dele, com o nome, no canto
    da tela que leva direto a ela. Dois eventos juntos dividem essa seção, em abas. Fora dela, a peça só aparece no Baú e, se for
    piso, parede ou porta já comprada, em Pisos e paredes.
  - **Quem vê**: a partir do nível da primeira peça. Antes disso, o jogador está aprendendo o jogo.
  - **Contam além do limite da sala**: enquanto o evento dura, cada peça diferente soma mais 20 pontos de decoração, mesmo com a sala cheia de enfeites (§6). Depois,
    conta como qualquer enfeite, e a porta, como qualquer porta. A tooltip diz até quando.
  - **O preço é o mesmo para todos**, em qualquer nível, como no resto da loja. A venda devolve metade dele (§3).
  - Não entram nos parabéns de nível nem nos desafios sorteados.
  - Os clientes e garçons falam do evento enquanto ele dura (§6).
  - Podem trazer também **pratos**, que ficam no cardápio e não na loja (§4).
  - Podem voltar: basta mudar as datas.

  **Natal** (até 6 de janeiro de 2027), com uma missão especial (§7) que paga os Diamantes do trenó:

  | Peça | Nível | Preço |
  |---|---|---|
  | Pilha de presentes | 7 | 2.000 moedas |
  | Árvore de Natal | 8 | 6.000 moedas |
  | Guirlanda (parede) | 9 | 3.000 moedas |
  | Meias penduradas (parede) | 10 | 5.000 moedas |
  | Trenó do Papai Noel | 11 | 8 Diamantes |
  | Pisca-pisca (parede, as luzes piscam) | 12 | 2.500 moedas |
  | Poltrona do Papai Noel | 14 | 15.000 moedas |
  | Porta com guirlanda | 15 | 25.000 moedas |

  | Prato | Nível | Estilo |
  |---|---|---|
  | Panetone | 7 | Para render |
  | Peru de Natal | 18 | Especial |
  | Tronco de Natal | 36 | Especial |

- **Peças de luxo**: do nível 21 ao 30, a loja libera uma em quase todo nível, em moedas
  (1,4 milhão ao todo), e do 24 em diante também a coleção Gala. São só pela beleza: decoram e cozinham como as outras.

## 9. Jogador novo

Recebe a lanchonete de 10×10 com 2 fogões, 2 balcões, 2 mesas com 4 cadeiras,
1 vaso, 1 garçom, 5.000 moedas, 5 Diamantes e nota de 3 estrelas
(`STARTING_STATE`). O estado do jogo é criado no primeiro acesso à tela de
jogo, não no cadastro.

## 10. Contas

- v1: usuário + senha, cadastro aberto, sessão em cookie httpOnly.
- **Menu do avatar** (no canto da tela): o que é do jogador e do jogo, e não da lanchonete. Editar o perfil, compartilhar (§12), rever as novidades de todas as versões, música, efeitos (§11) e sair da conta.
- **Perfil** ("Editar", no menu do avatar). Livre para mudar quando quiser e sem custo:
  - **Nome da lanchonete**, até 30 caracteres. É o que aparece no topo, na cidade e no painel de vizinhos.
    Sem nome, é "Lanchonete de <nome do jogador>"; na placa da cidade, só o nome do jogador.
  - **Nome do jogador**: como os vizinhos o veem quando ele visita, pede ou ajuda. Não é o usuário, que serve
    para entrar e para o endereço da visita, e não muda.
  - **Avatar**: qualquer personagem do elenco que não seja garçom. Quem nunca escolheu já começa com um.
- Futuro: trocar e recuperar a senha, e Discord, Google e provedores OAuth/OIDC customizados ligados à
  mesma conta. Isso é a **conta**, que só o jogador vê: entra no menu do avatar em uma linha própria, separada do perfil, que é o que os vizinhos veem.

## 11. Som

- Música de fundo: um loop instrumental leve de "café jazz" (swing, ~70 s,
  forma AABA), sintetizado no navegador, sem arquivos de áudio. Harmonia de
  turnaround comum do estilo; **melodia original do jogo**.
- Liga sozinha no primeiro clique/tecla (regra de autoplay dos navegadores),
  pausa com a aba escondida.
- **Sucesso**: uma fanfarra curta ao resgatar uma missão ou um desafio e ao subir de nível. Se o resgate também sobe de nível, toca uma vez só.
- **Dinheiro**: uma caixa registradora ("cha-ching") a cada cliente que come e paga na tela, mais baixa que a música. Quem paga junto toca uma
  vez só. Dinheiro que entra sem ninguém na cena (ausência, modo de edição) e a lanchonete de um vizinho não tocam.
- O menu do avatar (§10) liga e desliga a música e os efeitos, cada um por si; na visita, o botão "Som" no topo faz o mesmo. A escolha fica salva no
  navegador. A tela cheia continua com um botão no topo (menos no iPhone, onde o navegador não deixa).
- Partitura e o que é comum ao gênero ou próprio da música: [music.md](music.md).

## 12. Vizinhos

- **Andar pela própria lanchonete**: o personagem do jogador (o avatar do perfil) entra pela porta quando o jogo abre. Clicar no chão
  leva até lá, e clicar em uma cadeira livre senta nela, sem abrir nada na frente (o cartão da cadeira abre clicando de novo). **Nenhum outro clique o move**,
  nem o que fecha um cartão ou menu aberto, e nada espera por ele. Quando o jogador visita alguém, ele sai da própria sala. É só presença: não atende, não limpa nem muda vendas.
- **Falar**: clicar no próprio personagem (ou Enter) abre um campo de até **120 letras**, e a frase aparece em um balão sobre a cabeça dele,
  na própria lanchonete e nas visitas. Todos os jogadores que estão ali leem. Enviar fecha o campo; Esc, clicar fora ou enviar vazio também, e o que
  foi escrito e não enviado espera a próxima vez. O iniciante (§7) fala a partir do nível 2
  **na própria lanchonete**, e **na dos outros a partir do nível 5**, junto com as cartinhas. Antes disso ele lê os balões, e o jogo diz em que nível libera.
- **Uma frase só some depois que deu tempo de ler**: a nova empilha embaixo da anterior, até 3 por pessoa. O tempo depende do tamanho, corre para
  uma de cada vez, da mais antiga para a mais nova, e só quando há sinal de alguém na tela (mouse, toque ou tecla) e nada cobrindo a sala.
- **"zzz"** sobre a cabeça: ninguém está jogando com aquele personagem. Aparece na hora ao trocar de aba ou fechar o jogo, e depois de 2 minutos sem mexer em nada,
  sem dizer qual dos três. Os vizinhos do jogo também dormem.
- **A frase existe enquanto quem falou está na sala.** O dono que volta para a tela ainda vê os balões de quem continua lá; quem já foi levou as frases junto, e nada fica
  guardado. Para falar com o dono dormindo ou fora, o campo sugere **deixar uma cartinha**, com o que já foi escrito.
- **Quem é jogador**: tem sempre o nome em uma plaquinha escura e discreta **sob os pés**; o do próprio jogador, em dourado. Balão branco sobre
  a cabeça é só de quem está falando (ou o nome de um cliente ou garçom sob o mouse).
- **Todo jogador é vizinho de todos** (jogo caseiro, sem convites). O painel
  "Vizinhos" lista quem já abriu a lanchonete, com avatar, nome da lanchonete, nome do jogador e nível.
- **Na cidade**: os cafés de até **8 vizinhos** aparecem espalhados em volta da lanchonete, entre os prédios e nos gramados (menos na praça em frente),
  com placa (nome da lanchonete ou, sem ele, do dono) e nível; clicar em um leva à visita. O jogo não tem limite
  de vizinhos: quem não coube continua no painel. Durante a visita, o seu
  café aparece no lote do vizinho, como caminho de volta.
- **Favoritos** (estrela no painel, até 8): têm lote garantido, nos lugares
  mais próximos. Os lotes que sobram vão para quem jogou por último.
  Favoritar é particular (o vizinho não fica sabendo) e não dá bônus.
- **Compartilhar** (no menu do avatar, só a própria lanchonete): entrega o link `/cafe/<usuário>`, uma página pública com a foto do salão, o nome, o dono, o
  nível e a nota. A foto aparece também na conversa onde o link é colado. Quem tem conta entra dali na lanchonete; quem não tem é convidado
  a montar a sua. A foto mostra os móveis, os pratos dos balcões e o dono de verdade; os clientes nas mesas são só enfeite.
- **Visitar** (`/play/visit/<usuário>`): mostra a lanchonete do vizinho como
  ela está *agora* (o salão dele é simulado até o momento), mas uma visita
  sozinha **não muda nada no jogo do dono**. Não dá para editar nem comprar no café dele.
- **Andar pela lanchonete**: o visitante entra pela porta com o seu avatar e anda clicando no chão (3 casas
  por segundo, desviando dos móveis). **Pedir e ajudar exigem ir até lá**: a mesa para pedir, uma casa livre ao lado do fogão
  ou da mesa (ou das cadeiras dela) para limpar, a própria casa da sujeira no chão. O servidor confere que ele chegou. Com o mouse em cima, só o que tem ação mostra um tooltip, dizendo o que o clique faz.
  Clicar no que não tem ação só mostra o que é, sem andar até lá.
- **Visitar junto**: dois jogadores na mesma lanchonete se veem andar, falar e comer, também nas dos vizinhos do jogo. Só os jogadores são os mesmos para todos: os clientes são encenados
  em cada tela.
- **Voltar para casa**: clicar na porta, no botão "Voltar" ou no próprio café na cidade.
- **O que se vê do vizinho**: nível e XP, nota da casa e decoração, no mesmo lugar da própria tela.
- **O dono vê a visita acontecer**: com o jogo aberto, recebe um aviso e vê o avatar, com o nome do jogador,
  andando de verdade pela sala. Quem fecha a página ou fica 12 s sem dar notícia vai embora.
- **O dono está sempre lá**: com o jogo aberto, o visitante vê os passos dele de verdade, e os dos outros visitantes. Sem jogar, o personagem dele
  fica **parado**, perto dos fogões ou das mesas (ou onde estava, se parou de jogar durante a visita): só anda quando é ele mesmo jogando, e dorme ("zzz"). Só não aparece enquanto visita outra. É só presença: não fala, não cozinha nem limpa. Vale também para os vizinhos do jogo.
- **Pedir comida**: o visitante clica numa cadeira ou mesa, senta e vê o cardápio, com um card para cada prato dos balcões;
  clicar num card pede 1 porção. Clicar direto num balcão faz tudo sozinho: senta no lugar livre mais perto e pede 1 porção. Um garçom
  leva o prato à mesa, à vista do dono e dos outros visitantes (só na cena: a venda vale na hora do pedido). A cadeira do
  visitante não recebe clientes; com o salão cheio, um cliente cede a dele. **Quem pediu só levanta depois de comer**: até lá não anda,
  não ajuda, não faz outro pedido nem volta para casa. Paga o preço do cardápio (`porções × pricePerServing`), que vai
  para o dono. Cada porção dá **`10 × nível` XP ao visitante** e **`5 × nível` XP ao dono**,
  cada um pelo seu nível, seja qual for o prato. Não mexe na nota da casa nem conta para missões de evento
  (o XP vale normalmente para "alcançar nível"), mas conta para os desafios de vizinhança do visitante (§7).
- **Metade do balcão**: cada pedido leva no máximo metade das porções do
  balcão (arredondado para baixo), para não tirar um prato do cardápio do dono
  (§6).
- **Apetite** (limite do pedido): `5 + nível do visitante ÷ 4` porções a cada 4 h,
  somando todos os vizinhos. Janela móvel: cada pedido "volta" 4 h depois
  de feito. Sem apetite, não dá para pedir.
- **Ajudar**: clicar no que precisa de limpeza; o visitante vai até lá e limpa. Até **12 ajudas por vizinho a cada 4 h**, somando tudo:

  | O quê | Moedas (nível do visitante) | XP |
  |---|---|---|
  | Sujeira no chão ou louça em uma mesa | `50 + 10 × nível` | `5 × nível` |
  | Fogão com prato *estragado* | `100 + 20 × nível` | `10 × nível` |

  Enquanto houver ajudas, os fogões estragados mostram "Limpar" em destaque.
- **Sujeira**: em toda lanchonete surge uma a cada **10 min**, com ou sem gente, até **8 de uma vez** (3 delas em mesas com lugar,
  se houver; o resto no chão, à vista e aonde dá para andar). A mais velha some sozinha. É a mesma para todos os visitantes: quem limpa, limpa
  para todos. Só aparece na visita: não é tarefa do dono nem tira nada dele. Cada uma limpa sobe a nota da casa dele (§6) como **6 minutos com o melhor cardápio**.
  Uma mesa com louça é limpa no primeiro clique; no seguinte, o visitante senta.
- **Avaliar**: clicar nas estrelas do vizinho dá 5 estrelas à lanchonete dele, **1 vez a cada 24 h por vizinho**. Sobe
  a nota dela (§6) como **1 hora com o melhor cardápio** e dá **`15 × nível` XP** a quem avalia. Só existe avaliação positiva.
- **Cartinhas**: todo café tem uma **caixa de correio** na calçada, perto da porta. Na visita, clicar nela abre uma folha de papel para
  escrever ao dono; pelo painel "Vizinhos" dá para escrever a qualquer um, de qualquer lugar. A carta vai pelo correio: não exige
  andar até lá.
  - **Escrever libera no nível 5** (pouco mais de 1 h de jogo), e os parabéns do nível avisam. Antes disso, dá para receber e ler, mas não
    para responder: no lugar dos botões, o jogo diz em que nível libera.
  - **Só o dono lê.** Com carta nova, a caixa dele fica aberta, com os envelopes para fora e a bandeirinha levantada, e o jogo avisa quem
    escreveu. Clicar nela mostra as cartas: as novas primeiro, até 30. Dali dá para responder.
  - **Uma folha, uma carta.** O papel mostra só a carta aberta, ou a que está sendo escrita, sem histórico da conversa. Ao responder, "Reler a
    carta que chegou" vira para a carta original, e o que já foi escrito espera. Quem mandou nunca vê se a sua foi lida.
  - Até **280 letras**, com linhas e emojis. Cada pessoa pode ter **5 cartas sem ler** na mesma caixa; depois, espera o dono ler alguma.
    Contra abuso, cada jogador manda no máximo **50 cartas a cada 24 h**, somando todos os vizinhos.
  - Não dá moedas nem XP. Quem visita não vê se o vizinho tem carta. O iniciante (§7) só abre a caixa a partir do nível 2.
- **Presentes**: uma **lembrança** para um vizinho, com um recado de até 280 letras, se quiser. Escolhe-se pela folha da cartinha ou pelo
  painel "Vizinhos", em casa ou na visita. Quem dá paga em moedas; **nada passa de uma conta para a outra além da peça**.
  - **Lembranças** são enfeites que só existem como presente: a loja não vende, e ninguém compra para si. Decoram como qualquer enfeite
    (§6), custem o que custarem, e não são de coleção, conjunto nem evento. Não se vendem: jogar uma fora devolve **0**.
  - **Dar libera no nível 5**, junto com as cartinhas, e cada lembrança tem o seu nível, que é o de **quem dá**. Quem ganha pode ter qualquer nível.

    | Lembrança | Nível | Moedas |
    |---|---|---|
    | Porta-retratos | 5 | 1.500 |
    | Pinguim de geladeira | 5 | 2.000 |
    | Buquê na lata de leite | 6 | 4.000 |
    | Rosas vermelhas | 8 | 10.000 |
    | Globo de neve | 17 | 25.000 |
    | Capivara de boia | 23 | 60.000 |
    | Caixa de bombons | 30 | 150.000 |
    | Barco na garrafa | 37 | 300.000 |
    | Caixinha de música | 45 | 600.000 |
    | Urso gigante (2×2 casas) | 54 | 1.000.000 |

  - **De vez em quando**: 1 presente a cada **7 dias** para o mesmo vizinho, sem limite somando os vizinhos. Enquanto ele não abre o último,
    não dá para mandar outro a ele. A tela diz quando dá.
  - **Abrir**: o pacote chega fechado na caixa de correio e só diz de quem é. As lembranças de 150.000 moedas em diante vêm em **embrulho dourado**;
    o preço nunca aparece para quem ganha. Aberto, vai para o baú (§8), e dali para a sala. Dá para agradecer com uma cartinha.
  - **Difícil de perder**: enquanto houver pacote fechado, o embrulho dele fica no canto inferior direito da tela, e um clique leva direto a ele.
    O aviso de chegada também: clicar nele abre o pacote. Nenhum abre sozinho.
  - **A surpresa**: ao abrir, o pacote treme, estoura em confete e mostra a peça; o recado vem por último. O dourado e o perolado têm brilho e
    música a mais.
  - **De quem veio**: com o mouse na peça (ou tocando nela), a sala mostra "Presente de Ana", também para quem visita. Quem deu recebe um aviso
    quando o pacote é aberto.
  - **Do próprio jogo**: raro e entregue à mão, vem em um embrulho perolado. No lugar de quem deu, tem uma **assinatura** (é ela que aparece na
    caixa de correio, no aviso e na peça), e pode dar à peça um nome só daquela lanchonete. Não há a quem agradecer. O recado, só quem ganhou lê.
  - Dar e receber não rende XP, moedas nem missão. Vizinhos do jogo não dão nem recebem.
- **Avisos ao dono**: na próxima vez que o dono abre ou sincroniza o jogo,
  vê o que os vizinhos fizeram ("Ana comeu 4 porções de Coxinha aqui", "Ana limpou 6 sujeiras na sua lanchonete").
  Se o pedido fizer o dono subir de nível, a recompensa é paga e os parabéns
  aparecem nessa hora; já o resumo de clientes do intervalo sincronizado pela
  ação do vizinho não aparece.
- **Vizinhos do jogo**: lanchonetes prontas e caprichadas, para dar vontade de montar uma igual. Parecem as de um jogador, com nome de
  gente, avatar e nível, e vêm depois dos jogadores na lista.
  - **Dá para** andar, sentar, falar e **pedir comida**, com o mesmo preço, XP e apetite dos outros vizinhos (o apetite é um só, somando todos).
    O que se paga não vai para ninguém. **Não dá para** limpar, avaliar, favoritar nem escrever.
  - **Para se inspirar**: o mouse em cima de uma peça mostra também nome, cor, coleção, preço e, se o jogador ainda não chegou lá, o nível;
    piso, parede e porta ficam no card de decoração.
  - **Sempre no auge**: balcões cheios, fogões cozinhando, a nota que o cardápio merece e clientes entrando. Nada acaba, estraga nem muda de nota.
  - **Tudo ao alcance**: a sala só tem o que um jogador daquele nível pode ter, e o tamanho é o que se costuma ter quando as peças do estilo
    liberam, com no máximo **uma ampliação a mais**: há quem se apegue a um estilo e cresça com ele.
  - **Chegam aos poucos**: o jogador começa com os **2** de menor nível e, ao alcançar o nível de um deles, mais um abre a sua lanchonete, com aviso
    nos parabéns do nível. Quem já chegou não vai embora: fica na lista para sempre, os mais novos primeiro.
  - **Na cidade**: cada um tem endereço fixo, longe da lanchonete do jogador, e não ocupa o lote de ninguém. Aparecem os **3** que chegaram por último.
  - São oito: umas fiéis a uma coleção, outras de misturas:

    | Lanchonete | De quem | Nível e sala | Ideia |
    |---|---|---|---|
    | Varanda Azul | Sofia Nogueira | 7, 12×12 | as primeiras peças da loja, em azul e amarelo |
    | Linha Clara | Valéria Monteiro | 13, 14×14 | Moderna: paredes lisas, madeira clara e uma mesa comunitária |
    | Neon 58 | Thiago Farias | 18, 16×16 | Retrô de ponta a ponta: neon, cromado e jukebox |
    | Galpão da Estação | Leonardo Vieira | 22, 16×16 | Industrial, com a cozinha no meio do salão |
    | Bistrô Entrelinhas | Luiza Prado | 26, 16×16 | Bistrô, com livros e piano |
    | Quintal dos Ipês | Camila Tavares | 33, 18×18 | Jardim em volta de uma fonte |
    | Solar das Águas | Ricardo Moura | 40, 20×20 | Gala com azulejo, marchetaria e um caminho de plantas |
    | Casa Antunes | Eduardo Antunes | 46, 20×20 | Clássica, com mesa de banquete |
- Números em `catalog/content/neighbors.ts`, salas do jogo em `catalog/content/residents/`; motivo do balanceamento em
  [decisions.md](decisions.md).

## 13. Fora da v1 (preparado para depois)

- Social, próximos passos: garçons com nome/avatar de vizinhos.
- Presente por raspadinha completa (um enfeite, entregue no baú).
- **9º garçom** (ideia, ainda sem data): no nível 46, por 4 milhões de moedas, quando houver um personagem novo para a vaga. Por que
  esperar: [decisão](decisions/salao.md#2026-12-24--o-9º-garçom-fica-para-depois).
- **Segundo andar** (ideia, ainda sem data): a mesma casa ganha mais uma sala, entre os níveis 50 e 55, por 15 a 20 milhões de moedas. É a
  alternativa ao segundo restaurante, abaixo; convém existir antes de alguém chegar ao nível 50.
- **Segundo restaurante** (ideia, ainda sem data): a última ampliação libera no nível 32 e a última vaga de garçom, no 39.
  Dali em diante só o conforto (§6) continua, e sobram moedas. Entre os **níveis 50 e 55**, o jogador poderia abrir outra casa e gerenciar as duas.
  - **Recomeça em cada casa**: sala, ampliações, móveis, fogões, balcões, garçons, nota e conforto. A casa nova começa com 3
    estrelas e tem a sua própria inauguração (§6).
  - **É do jogador e vale nas duas**: nível, XP, moedas, Diamantes, receitas, missões, raspadinha, Despensa e baú.
  - **Cada lugar tem uma regra própria**, para não ser uma cópia do primeiro. Exemplo: uma casa na serra, onde pratos longos
    rendem mais e basta uma visita por dia.
  - **Riscos a resolver antes**: virar tarefa em dobro a cada visita; o recomeço ser curto, porque tudo já está liberado (de 10×10 a
    20×20 são 5,2 milhões de moedas); e o XP das duas casas acelerar os níveis. Pede preços próprios e simulação.
  - **Em aberto**: qual casa os vizinhos visitam (§12).
