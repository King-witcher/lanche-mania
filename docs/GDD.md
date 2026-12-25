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
| **Moedas** | clientes pagando porções (inclusive vizinhos, §12); ajudar vizinhos; recompensas de nível, missões e desafios; raspadinha do dia (§7) | receitas, móveis, evolução de fogões, pisos, paredes e portas, ampliações, conforto da casa (§6), garçons, temperos e poções (§4), pedir comida no vizinho |
| **Diamantes** (premium) | só jogando: +1 por nível (+3 a cada 5), algumas missões, metas com prazo, missões especiais, raspadinha do dia (§7), visita da Aurora (§6) | apressar um prato; móveis especiais; a última ampliação (§8); boost de XP (§7) |

- Nunca há dinheiro real. Toda alteração de saldo gera uma linha no
  **extrato** (ledger) com motivo, para auditoria e depuração.
- Saldo nunca fica negativo: a compra falha se faltar saldo.
- Vender um móvel devolve 50% do preço (arredondado para baixo) na mesma
  moeda. Pisos, paredes e portas não são reembolsáveis. Peça de evento devolve metade do preço de até o nível 15 (§8).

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

- **Sem preparo**: escolher a receita já põe o prato no fogo, sem outros cliques. O modo de fazer
  ("Moer os grãos", "Bater a massa"...) fica só no catálogo: nenhuma tela mostra.
- **Vizinho ajudando** (§12): um vizinho pode limpar um fogão estragado na sua cozinha.
- **Modelos e níveis do fogão**: o fogão simples é o do começo. Todos os outros
  modelos cozinham melhor que ele, iguais entre si, e evoluem no lugar até o
  nível 3. O bônus é do nível, nunca do modelo: o estilo é escolha de gosto.

  | Fogão | Libera no nível do jogador | Tempo no fogo | Porções e ingredientes |
  |---|---|---|---|
  | Simples | início (extra, no 5) | normal | normal |
  | Outro modelo, nível 1 | o do modelo (o primeiro, no 9) | −10% | +15% |
  | Nível 2 | 11 (ou o do modelo) | −20% | +30% |
  | Nível 3 | 22 (ou o do modelo) | −30% | +50% |

  - **O simples não evolui**: é trocado por outro modelo no mesmo lugar, pelo preço
    do modelo menos o que a venda do simples devolveria. Conta como compra
    daquela peça, mas não como um fogão a mais.
  - A loja só vende o nível 1. O custo do prato cresce com as porções, e o cardápio
    já mostra os números do fogão aberto.
  - Dá para evoluir ou trocar com um prato no fogo: o tempo dele não muda, e as
    porções seguem o nível na hora de servir. O tempo poupado aumenta o prazo do
    prato pronto, que nunca estraga antes do que estragaria no simples.
  - Evoluir também dá decoração (pela média dos fogões, §6): +6 pontos no nível 2 e
    mais 14 no 3, porque cada ponto vale um pouco menos que o anterior.
  - O fogão evoluído pode ir para o baú, e a venda devolve metade de tudo o que foi pago nele.

  | Modelo | Comprar | Trocar um simples | Evoluir ao 2 | Evoluir ao 3 |
  |---|---|---|---|---|
  | Simples | 2.000 | – | – | – |
  | Industrial | 4.500 | 3.500 | 15.000 | 60.000 |
  | Retrô | 9.000 | 8.000 | 15.000 | 60.000 |
  | Tandoor | 15.000 | 14.000 | 15.000 | 60.000 |
  | Esmaltado | 100.000 | 99.000 | 15.000 | 60.000 |
  | De gala | 125.000 | 124.000 | 15.000 | 60.000 |
- **Apressar**: com Diamantes, em um prato cozinhando. **−1 h** custa 1 e tira uma hora inteira, quantas vezes o jogador quiser;
  **Pronto agora** termina na hora e custa `max(1, ceil(horas restantes))`. Na última hora só há o segundo. Não muda por quanto tempo o prato pronto dura.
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
  custo, com filtro por estilo; prato ainda não servido leva o selo "Novo"; os detalhes (porções, preço e XP por porção, venda total, em quanto tempo a fornada vende no salão do jogador, no movimento normal e como único prato, e o prazo no fogão) ficam numa tooltip, abaixo de uma descrição curta do prato. Só
  aparecem as receitas liberadas e as do próximo nível que traz novidade. O
  prato que a missão pede vem primeiro.
  Abre ao clicar num fogão vazio ou pelo botão Cardápio da barra; por ele, o
  prato vai para o fogão livre de maior nível, e os tempos e porções são os dele. Sem fogão livre, é só para consulta
  (clicar no prato mostra os detalhes).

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
  sempre com confirmação e sem reembolso. Se era a única comida nos balcões,
  a confirmação avisa que a reputação vai cair (§6), a não ser até o nível 2, com a lanchonete fechada ou com o fechamento agendado.
- Um balcão com porções não pode ser vendido nem guardado no baú (§8), e o último
  balcão e o último fogão ficam sempre na sala.
- **Trocar no lugar**: qualquer balcão pode virar outro modelo já liberado, vazio ou não. A comida e o tempero continuam nele. Custa o preço
  do novo menos metade do atual, como vender e comprar; se der menos que zero, o jogador recebe a diferença. Conta como compra daquela
  peça, mas não como um balcão a mais. Está no clique do balcão e no menu do botão direito.
- Todo balcão guarda a mesma comida: os mais caros só decoram mais.

## 6. Salão: clientes, garçons e reputação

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
- **Decoração**: bônus = `0,31 × ln(1 + pontos / 20)`. Não há teto: cada ponto
  sempre vale alguma coisa, e cada um vale um pouco menos que o anterior (25 pontos,
  +25%; 80, +50%; 240, +80%; 500, +101%). Com muitos pontos, cada vez que eles dobram o bônus sobe uns 21 pontos percentuais. O total de pontos é sempre inteiro. Os pontos da sala são:
  - fogões, balcões, mesas e cadeiras pela **média** de cada tipo: o que conta é
    a qualidade do conjunto, não quantos há;
  - decoração e enfeites de parede pela **soma**, só as **2 primeiras peças iguais** (exceção: peça de repetir, §8). Um par, pela
    simetria: mobiliar bem a sala vale mais que encher uma sala simples de enfeites baratos;
  - o **piso, a parede e a porta em uso** (§8);
  - os **conjuntos** completos;
  - peça de **evento** (§8) cresce com o nível do dono enquanto ele dura, e vale quase nada depois.
- **Notas das peças caras**: até o nível 20 a nota segue o preço, e piso e parede do mesmo preço valem o mesmo. Do 21 em diante ela cresce uns **9% por nível** (dobra a cada 8),
  para uma peça nova sempre ser sentida numa sala que já tem muitos pontos. Piso, parede e porta seguem a régua
  `30 × 1,09^(nível − 21)`; as outras, uma fração dela.
  A porta indiana, bem mais barata, fica abaixo dela; a de gala, paga em Diamantes, acima.
- **O bônus vale dos dois lados**: ele se divide em duas partes iguais, `√(1 + bônus)`. Uma traz **mais clientes**; a outra faz
  **cada cliente pagar mais e dar mais XP**. Com +50%, vêm 22% mais clientes e cada um paga e dá 22% a mais. Assim decorar ajuda também quem
  entra pouco e já vende tudo o que cozinha.
  - Vale sobre o preço já com o tempero (§4) e arredonda por porção; o boost de XP (§7) dobra o resultado.
  - O cardápio, o cartão do balcão e o card de clientes/h já mostram os números com a decoração e o conforto.
  - Vizinho (§12) paga o preço de base do cardápio: só vale para os clientes do salão.
  - Na cena, quanto mais bonita a sala, mais gente termina de comer com corações e às vezes a elogia. É só enfeite, não paga nada.
- **Conjuntos**: 2 ou 3 enfeites que contam uma historinha juntos (estante + luminária =
  "Cantinho da leitura") somam alguns pontos a mais quando estão todos na sala. Cada conjunto vale
  **uma vez**, não importa quantas cópias haja. São só de decoração e enfeites de parede, que não
  tomam o lugar de outra peça. Lista em `catalog/content/decor-sets.ts`.
- **Trocar fogão, balcão, mesa, cadeira, piso, parede ou porta por outro de nota maior nunca tira pontos**, e
  misturar coleções (§8) é livre. Enfeite novo também nunca tira. O que baixa os pontos é tirar um enfeite (o que pode
  desfazer um conjunto), trocar por uma peça de nota menor ou acrescentar uma cadeira, mesa, balcão ou fogão abaixo da média.
- A loja mostra, ao lado de uma flor, **quanto vale cada peça**, em pontos inteiros. É sempre a nota dela, nunca a
  diferença para o que está em uso. Em fogão, balcão, mesa e cadeira a aba e a tooltip dizem que vale a **média**, porque a sala só ganha
  aquela nota com o conjunto inteiro; trocar ou evoluir um fogão avisa o mesmo. Os detalhes do enfeite (mouse em cima ou botão "i") dizem de que conjunto ele faz parte, quais são
  as outras peças e quanto soma, com um ✓ quando está completo.
- **Garçons**: cada um cuida de **7 lugares**. Cadeira além disso não traz
  ninguém, e a tela avisa.
- **Conforto da casa**: na aba Conforto da loja, cada nível melhora de uma vez **todas as cadeiras**, de qualquer estilo, até as que vierem depois.
  Os níveis são comprados em ordem (`COMFORT_LEVELS`):

  | Conforto | Libera no nível | Preço | Bônus, ao todo |
  |---|---|---|---|
  | Assentos macios | 28 | 1.500.000 | +15% |
  | Conforto de hotel | 43 | 6.000.000 | +30% |

  Divide-se como a decoração: `√(1 + bônus)` mais clientes, e cada um paga e dá de XP `√(1 + bônus)` vezes mais. Assim quem entra uma vez
  por dia e já vende tudo também ganha. O vizinho (§12) paga o preço de base.
- **Fluxo** (clientes/hora) = `lugares com garçom × 5 × multiplicador da
  reputação × √(1 + bônus de decoração) × √(1 + bônus de conforto) × movimento × inauguração` (movimento: veja **Fechar a
  lanchonete**; é 1 no dia a dia), com `lugares com garçom =
  min(lugares, garçons × 7)`, no máximo 56. O limite é de lugares, não de clientes: por isso
  reputação, decoração e conforto contam sempre, e uma sala bonita não precisa ser lotada.
- Simulação em passos de 1 minuto, com acumulador fracionário persistido.
  Cada cliente que chega:
  - se há porção em algum balcão: consome 1 porção (veja **Qual prato**), paga
    `pricePerServing`, mais o bônus do tempero (§4), e avalia a lanchonete com 5 estrelas;
  - se não há comida: vai embora e avalia com 1 estrela.
- **Qual prato**: qualquer balcão com comida tem a mesma chance, por uma conta
  determinística do minuto da chegada. A quantidade de porções não pesa: um balcão com
  poucas esvazia logo e fica livre.
- **Reputação**: vai de **1 a 5 estrelas** (ex.: 4,6), começa em 3 e é a média das
  avaliações recentes: cada uma puxa a nota 1/250 da distância até ela. Por isso
  reputação baixa sobe rápido, alta cai rápido, e em 3 estrelas subir e cair
  custam o mesmo.
- **Limite de queda**: cada vez que o balcão fica vazio, a nota cai no máximo **2
  estrelas** (e nunca abaixo de 1). Ao chegar aí, a lanchonete **fecha sozinha** e um aviso conta o
  porquê. O limite só se renova quando alguém volta a comer: reaberta sem comida, ela fecha de novo
  no primeiro cliente.
- **Inauguração**: a rua vem conhecer a casa. Os **20 primeiros clientes** chegam **3 vezes mais rápido**, os **20 seguintes, 2 vezes**, até o 100º, **1,5 vez**, e
  daí em diante o movimento é o normal. A descida é aos poucos para a sala não parecer vazia de repente. O **primeiro de todos espera
  na porta** até haver comida: entra em até 1 min depois do primeiro prato servido.
- **Começo sem punição**: até o **nível 2**, quem não acha comida vai embora sem avaliar, e a nota não cai. Se isso acontecer
  numa ausência, um aviso conta quantos foram, diz que do nível 3 em diante a nota cai e ensina a agendar o fechamento.
- **Multiplicador da reputação**: 4 estrelas é o normal (×1) e cada estrela vale
  0,2: de ×0,4 com 1 estrela a ×1,2 com 5.
- **Nota truncada**: conta e tela usam a nota em décimos, sem arredondar para cima: 4,999
  ainda é 4,9, e o movimento só sobe quando o décimo seguinte chega. De 4,9 a 5 a subida é
  constante (uns 250 clientes atendidos), porque uma média sozinha nunca chegaria a 5.
- **Visita da Aurora**: quem fica **6 horas seguidas aberta com 5 estrelas** (5,0) recebe a Aurora, que come como qualquer
  cliente e deixa **1 Diamante**. Números em `catalog/content/star-visit.ts`.
  - As horas contam com o jogador fora. Voltam a zero quando a nota sai de 5,0 ou a lanchonete fecha; sem lugares
    (no meio de uma reforma), só param de contar.
  - **Visita garantida não se perde**: depois das 6 horas, pode fechar ou perder a nota. Ela espera o jogador estar na
    tela, com a lanchonete aberta e alguém comendo. Só então a contagem recomeça.
  - **No máximo uma a cada 3 dias**. Garantida antes disso, ela espera a data.
  - Um aviso comemora a chegada, e ela diz por que veio. No modo de edição a sala está vazia: o Diamante entra na hora, só com o aviso.
- **Fechar a lanchonete**: clicar na porta abre um cartão com o botão de fechar
  ou abrir e uma frase curta, só com o que o botão não diz. É de graça e quando o jogador quiser; não há botão na barra. Serve para sair sem ter como encher o balcão.
  - **Fechada**, ninguém chega: nada vende, nada dá XP e a reputação não muda. A comida do
    balcão fica guardada. Os fogões seguem o relógio: cozinham e o prato pronto pode estragar.
  - **Fechar quando a comida acabar**: com comida no balcão, o cartão também deixa agendar. Ela segue
    vendendo e fecha sozinha logo depois da última porção, mesmo com o jogador fora: ninguém encontra o
    balcão vazio, e a reputação não cai. Servir mais comida adia o fechamento. Só conta o que está no
    balcão, não o que está no fogão. Enquanto está agendado, a porta mostra "Fecha ao acabar", e o mesmo
    cartão cancela ou fecha na hora. Ao fechar, um aviso conta o que houve. Vale uma vez: ao reabrir, é preciso agendar de novo.
  - **Reaberta**, o movimento volta aos poucos: começa em 25% e chega ao normal em **30 min**.
    Fechar de novo recomeça a conta. É o custo de fechar: compensa em ausências de mais de
    uns 30 min, não para cobrir cada balcão vazio com o jogador por perto.
  - Só o jogador reabre; servir um prato não abre. Enquanto está fechada, a porta mostra
    "Fechado", e com comida no balcão o guia da missão aponta para ela.
  - Na cena: quem está comendo termina, os garçons saem pela porta e as luzes se apagam
    quando o último sai. Quem vinha chegando dá meia-volta (se o servidor já contou a venda,
    o dinheiro entra na hora). Ao reabrir, as luzes acendem e os garçons voltam a pé. No modo
    de edição a sala aparece acesa.
- Garçons são contratados com moedas: preço `2.000 × (garçons atuais)²`. O 1º vem
  com a casa; do 2º ao 8º, liberam nos níveis 3, 7, 12, 17, 25, 30 e 39. Quem já tinha mais do que o nível permite fica com eles.
- O navegador mostra clientes e garçons andando de forma **cosmética**: a
  cada sincronização, encena os clientes que o servidor simulou (até 8
  servidos e 2 insatisfeitos por vez). O cliente chega de carro (ou
  a pé), abre a porta, senta e pede o prato; o garçom busca no balcão, leva à mesa, o
  cliente come, sai pela porta e vai embora de táxi, carro de aplicativo, lotação ou a pé. Quem espera condução faz fila na
  faixa amarela, virado para a rua: até 2 dividem um carro, com mais gente vem uma lotação que leva todos, e com a
  faixa cheia (6 pessoas) quem sai vai a pé. Sem garçom ou
  sem cliente simulado, ninguém aparece. A animação nunca altera estado.
- **Cada pessoa tem nome e personalidade**: são 32 clientes e 8 garçons
  (quem é cada um: [characters.md](characters.md)). O garçom contratado tem sempre a mesma
  cara, na cena e no painel "Equipe". Nenhum cliente está em dois lugares ao mesmo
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
- **Conversas**: ao chegar, comer ou não achar comida, a pessoa às vezes solta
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
- **Seu Osvaldo vem de bicicleta**: deixa a Filomena parada perto da porta e
  volta pedalando.
- Personagens, favoritos e conversas são cosméticos: não mudam fluxo, vendas, preço nem
  reputação. A visita da Aurora também não: ela é um dos clientes já simulados, e só traz o Diamante.
- **O pagamento aparece quando o cliente termina de comer**: as moedas e o XP
  sobem da cabeça dele e só então entram no saldo e na barra da tela (até lá,
  a tela também não deixa gastar esse dinheiro). O servidor já creditou a
  venda na sincronização. Abrir a edição soma na hora o que falta pagar. Quem
  não acha comida mostra "Sem comida!" e vai embora. Se já há comida em algum
  balcão, a cena não encena essas reclamações atrasadas (a perda de reputação
  já foi contada).
- **Só a ausência longa vira aviso**: quando a sincronização traz mais clientes
  do que a cena encena, um aviso curto resume as vendas dos demais, que entram
  no saldo na hora, e quantos foram embora sem comer. Clientes perdidos e queda da nota vêm em **vermelho**, em um aviso só, que também
  conta se a lanchonete fechou sozinha. Outro, neutro, diz o que fazer: como reabrir ou, se ela ainda está aberta, agendar o
  fechamento antes de sair.
- A tela **explica os números que não são óbvios**: passar o mouse ou tocar em
  reputação e clientes/h abre um card curto, sem fórmulas. O de reputação diz quem avalia bem (quem come), quem avalia mal (quem não
  encontra comida), quanto a nota pesa nos clientes e quanto falta para a visita da Aurora. Com 5,0, a nota fica dourada na barra. O de XP só diz quanto falta para o próximo nível; clicar abre a janela de níveis (§7). O de clientes/h não traz dicas: mostra quanto pesam lugares (e
  quantos têm garçom), reputação, decoração e conforto (e quanto os dois fazem cada um pagar), com ícones no lugar dos nomes, e dois tempos: quanto a comida do balcão dura no movimento
  normal e quanto falta para o próximo prato ficar pronto para servir; o de Moedas e o de Diamantes, uma frase com a principal forma de ganhar; clicar num móvel diz o que ele faz (cadeira que não conta como
  lugar aparece em vermelho); o card de reputação e o aviso de ausência ligam a queda ao
  balcão vazio.

## 7. Progressão

- XP vem de **vender**: cada cliente que come uma porção dá o XP do prato
  (`xpPerServing`), vezes o que a decoração e o conforto somam (§6). O XP é escolhido prato a prato: perto de **nível + 5**, com no mínimo 10,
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
  | 2 | terceiro balcão (três pratos à venda); decoração; pratos que esperam o jogador voltar; agendar o fechamento |
  | 3 | segundo garçom; boost de XP na Loja; balcão vazio passa a derrubar a nota (§6) |
  | 4 | terceiro fogão |
  | 5 | pratos para a noite; escrever cartinhas e falar na lanchonete dos vizinhos (§12) |
  | 6 | primeira ampliação |
  | 7 | terceiro garçom |
  | 10 | temperos, e a Despensa na barra (§4) |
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
  | Inauguração | nível 2 | Cardápio, Loja e Missões | café e pão de queijo | só cadeiras (e o baú, se tiver algo) |
  | Livre | sempre | tudo | tudo o que o nível libera | tudo |

  - **A Loja espera o primeiro cliente**: comprar um móvel esvazia a sala, e o jogador perderia o momento em que alguém chega, come e paga.
  - As missões do nível 1 e o café todo vendido somam o XP do nível 2: dá uns 10 min, com uma pequena espera no fim.
  - **Não dá para pular**: um iniciante poderia tocar no atalho sem querer e perder o aprendizado.
  - Os móveis do começo não se movem, guardam nem vendem até o nível 2; só as cadeiras, que a missão manda comprar.
  - É só a tela que esconde: o servidor aceita tudo o que o nível permite.
  - **"Antes de sair"** (nível 2) ensina a agendar o fechamento (§6), antes de a nota poder cair. Vem depois do misto quente, um prato de
    1 h: a primeira coisa do nível 2 não pode ser ir embora.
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
  pela metade ou já concluída ("alcançar nível", "ampliar" e "ter lugares" olham o estado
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
  missão que ensina uma mecânica nova e abre mesmo com as 3 vagas ocupadas: "Equipe afinada", contratar o terceiro garçom, no nível 7, "Toque de tempero", temperar 30 porções, no nível 10, e "Pressa na cozinha", usar uma poção, no 13), as
  missões restantes viram metas longas, sem prazo, e o painel ganha duas seções:

  | Seção | O que tem |
  |---|---|
  | **Hoje** | os 3 desafios do dia |
  | **Mais** | missões especiais, a meta com prazo e as metas longas |

  A primeira das metas longas, "Cinco estrelas" (servir um cliente com a reputação em 5,0; 2 Diamantes), lembra de agendar o
  fechamento antes de sair (§6).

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
  horas de fogão, visitar vizinhos em 4 dias diferentes, uma compra de luxo ou 5 peças de uma coleção no salão. Paga `1.000 × nível` moedas e 5 Diamantes. A próxima surge 2 dias depois do prazo da
  anterior, mesmo que esta tenha sido concluída antes.
  - A compra só pede o que o jogador ainda não tem e já liberou, entre `2.000 × nível` e `15.000 × nível` moedas; o bônus em
    moedas é no máximo 1/4 do preço, para não valer a pena comprar e revender.
  - A coleção sorteada é uma de que ainda faltam pelo menos 2 das 5 peças, contando sala e baú.
- **Missões especiais**: lançadas à mão no catálogo (`content/special-challenges.ts`), com início e fim iguais para todos
  e tamanho conforme o nível. Podem aparecer junto com a meta com prazo.
- **Regras comuns aos desafios e metas**:
  - O tamanho segue o nível, e não o salão real: tirar cadeiras não facilita. Meta e prêmio ficam fixos desde o sorteio.
  - Só conta o que acontece depois que o desafio abre (as missões contam desde o começo). A exceção é "Sala com
    estilo", que olha o que está no salão agora.
  - "Pratos diferentes" no fogão só conta os de 1 h ou mais, e visitar vizinhos conta no máximo 1 vez por dia.
  - Nada pede o impossível: só pratos liberados, e visitas só quando há vizinhos.
  - Nos de ganhar moedas com os clientes, o bônus do tempero (§4) conta.
  - O dia vira às 4 h, como na raspadinha, mas a troca só acontece quando o jogador entra: o que o salão vendeu
    na ausência ainda conta para os antigos. Depois do prazo, só essas vendas contam, e não visitas a vizinhos.
  - Perder o prazo não tira nada. Prêmio concluído espera o resgate para sempre.
  - "Clientes seguidos" recomeça do zero quando alguém vai embora sem comer.
  - Não dão XP: ele controla o ritmo dos níveis.

- **Raspadinha**: um cartão de 7 casas; raspa-se uma por dia, com o dedo ou o mouse, e ela mostra o que pagou. Não há
  sorte: o prêmio de cada dia é fixo e sobe até o último. A casa fechada mostra só se há Diamantes embaixo ou apenas moedas.

  | Dia | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
  |---|---|---|---|---|---|---|---|
  | Moedas (× base do cartão) | 0,75 | 0,85 | 0,95 | 1,05 | 1,15 | 1,25 | 4 |
  | Diamantes | 0 | 0 | 1 | 0 | 1 | 2 | 5 |

  Cada cartão completo faz o próximo pagar mais **moedas**, até o 5º; daí em diante todos pagam como o 5º. A base é de 250, 300, 350, 400 e
  `450 × nível`. Os **Diamantes são sempre 9 por cartão**: eles são escassos, e o preço das coisas em Diamantes não sobe com o nível.

  - **Pular um dia recomeça o cartão**: volta ao dia 1, e só 7 dias seguidos chegam ao prêmio grande. O que já foi pago
    fica, e o cartão não cai de valor: quem estava no 4º recomeça o 4º. Pular depois de completar um não custa nada.
  - O cartão não segue a semana: começa no dia em que se raspa a primeira casa, e o próximo vem logo no dia seguinte ao 7º.
  - O dia vira às **4 h da manhã** (horário de Brasília), para a madrugada
    contar como o mesmo dia.
  - Não dá XP: ele controla o ritmo dos níveis.
  - Do nível 2 em diante, tem um botão próprio no canto inferior esquerdo, com o número 1 quando a do dia espera, e abre
    sozinha nessa hora, depois dos parabéns de nível.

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
- **Ampliação à vista**: do nível que a libera até a compra, o terreno que ela ocuparia aparece pontilhado nos dois
  lados da frente, com uma seta em cada um. Clicar ali abre a confirmação, com o tamanho e o preço. Sem saldo, a marca
  fica apagada. Some na edição e não aparece para visitantes. A aba Ampliação da loja continua valendo, e
  mostra o preço da próxima sala antes do nível dela, para dar tempo de guardar.
- Móveis ocupam `width × depth` tiles; rotações de 90° trocam as dimensões.
  Não podem sair da grade nem se sobrepor.
- **Enfeites de parede** (quadros, relógios, espelhos, prateleiras, janela) ficam
  pendurados nas duas paredes do fundo, em 1 ou 2 casas de parede. Não ocupam o
  chão nem bloqueiam a passagem: pode haver um fogão ou uma mesa embaixo. Só não
  podem se sobrepor nem cobrir a porta. Somam decoração e contam para a missão
  de decorar. Como não gastam piso, custam mais que um móvel com os mesmos
  pontos (como as portas). Girar troca de parede, e arrastar passa de uma para a outra.
- Modo edição: comprar e posicionar, mover, girar, guardar, vender. Entra-se nele pelo
  próprio móvel ("Editar móvel", também no cardápio e no painel do fogão). Para mexer em uma peça só, sem
  entrar na edição, há o menu do botão direito. Mover e girar são grátis e podem ser desfeitos enquanto a edição está
  aberta; compra, venda e baú não.
  - **Mouse:** arrastar move, clique seleciona, botão direito gira. Atalhos:
    `R` gira, `G` guarda, `Delete` vende, `Ctrl+Z` desfaz, `Esc` volta um passo.
  - Nada flutua sobre a sala: os botões ficam na barra de baixo. Com um móvel selecionado são Girar e Guardar
    (e Vender, só no toque); sem nenhum, Loja e Baú.
  - **Botão direito fora da edição:** abre o menu do móvel: o que ele faz agora (no fogão: escolher
    receita, servir, limpar, evoluir ou trocar, jogar a comida fora; no balcão: temperar, trocar, jogar a comida fora) e editar, mover, girar, guardar e vender. É um atalho:
    tudo o que está nele também se faz pelo clique ou toque.
  - **Mouse em cima, fora da edição:** o nome do móvel, os pontos de decoração e, em mesa e cadeira, se conta como lugar. A explicação
    completa fica no cartão que o clique abre.
  - **Toque:** tocar seleciona e arrastar o selecionado move; arrastar fora
    dele move a câmera.
  - Soltar onde não cabe devolve o móvel ao lugar de antes.
  - Comprar continua com outro igual na mão até o jogador parar ou o saldo
    não dar para mais um.
  - Cadeira encostada numa mesa se vira sozinha para ela, a não ser que o
    jogador a tenha girado enquanto a posiciona.
  - O piso sob cada cadeira mostra se ela conta como lugar (verde) ou não
    (vermelho), já contando com o móvel na mão. A cadeira na mão segue as mesmas cores, e o móvel inteiro
    fica avermelhado onde não cabe: a barra não repete isso em texto. O salão fica vazio e em
    pausa (só visual) durante a edição.
- **Baú**: guarda de graça, sem limite e desde o nível 1, qualquer móvel ou enfeite
  de parede que o jogador não queira na sala. Não é um móvel: abre pela barra
  de edição ou pela seção "Baú" da loja, e não ocupa piso. O que está
  guardado não conta como lugar nem decoração. Colocar de volta é grátis, não exige
  nível e não conta para missões. Como na venda, fogão e balcão precisam estar vazios, e o
  último de cada fica na sala. Também se vende direto do baú, uma peça ou todas as iguais, pela mesma metade
  do preço (§3).
- Balcão extra libera no nível 2, junto com o terceiro prato, e fogão extra no nível 4: antes disso, o
  que aumenta a renda são lugares, decoração e o segundo garçom (§7).
- Piso, parede e porta são estilos globais da lanchonete, comprados uma vez e
  trocados à vontade entre os já comprados. Todos começam com o piso de madeira e a parede
  creme (+0); os outros somam mais quanto mais custam (piso de +1 a +109, parede de +3 a +154). Até o nível 20
  são baratos, porque as moedas vão para fogões e ampliações; depois, nenhum piso ou parede custa mais do que o nível dele rende.
- **Cores**: a cadeira e a mesa de madeira, as cadeiras de plástico e estofada, nove pisos e onze paredes vêm em mais de uma cor. É um card só na loja, com uma bolinha por cor, e
  o nível, o preço e os pontos são os mesmos. Piso e parede se compram **uma cor de
  cada vez**: a primeira pelo preço cheio, as outras por 20% dele. Cor comprada fica para sempre, e trocar entre elas é grátis. Outra cor não conta como
  piso ou parede nova para missões. A loja não explica o desconto: o jogador percebe pelo preço. A cor da cadeira e da mesa
  se escolhe na compra e **não muda depois**: para ter outra, é preciso comprar outra. A madeira já vem em cinco cores no nível 1. Enfeite não tem cores: cada uma contaria como peça diferente.
- **Porta**: é a primeira coisa que o cliente vê, então a que está em uso soma
  bastante decoração (de +6 a +183) sem ocupar
  piso. Em troca, custa mais que móveis com a mesma pontuação. Todos começam
  com a porta simples (+0); os outros modelos liberam a partir do nível 5, e
  a de gala é paga em Diamantes.
- **Loja**: 7 seções, e mais uma no topo enquanto houver evento (abaixo). Cozinha (fogões, balcões), Mesas e cadeiras (mesas, cadeiras, conforto), Enfeites (de chão, de parede) e Reforma
  (pisos, paredes, portas, ampliação) se dividem em abas, assim como a Despensa (temperos, poções, boost de XP), que
  junta o que se gasta; Coleções e Baú não têm tipos.
  Uma seção abre na aba que a missão pede, depois na que tem novidade e, sem nenhuma das duas, na primeira.
- **Coleções**: quase toda peça da loja é de uma coleção, desenhada para ficar bem junto das
  outras. Servem para achar o que combina, para planejar e para o desafio "Sala com estilo" (§7). **Não dão pontos**: misturar
  é livre. Em Coleções, a loja abre em uma galeria: a foto de uma sala montada, o nível em que ela libera e quantas peças o jogador já tem
  (na sala ou no baú; cores e fogões evoluídos contam como a mesma peça). Primeiro as que ele começou, depois as outras já
  liberadas. **Uma coleção libera junto com a sua primeira peça.** Das trancadas, só a próxima aparece, em cinza e sem abrir. A loja mostra as peças por tipo ou por coleção. **Por tipo**, só o que já liberou, o que o
  jogador já comprou e a próxima novidade daquele tipo, mesmo que falte mais de um nível (o cardápio
  faz igual, com os pratos do próximo nível). O mais novo vem primeiro, e o que falta liberar, por último. **Por coleção**, todas as peças da que estiver aberta, para planejar.
- **Uma coleção não precisa ter peça de todo tipo**, só mesa, cadeira, decoração, piso e parede. Uma peça pode ter visual
  próprio e ser **avulsa**: estante, aquário, fogão simples, fogão esmaltado, os pisos colmeia e mosaico de flores
  e a parede de painel ripado.
- **Cada coleção aparece aos poucos**, no máximo 2 peças por nível: a mesa e a cadeira chegam juntas, e as
  peças que mais decoram, no fim. As coleções se sobrepõem, para sempre haver mais de uma crescendo.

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

  Todas as peças estão na loja, com a arte definitiva. Peça nova só entra na loja com
  a arte pronta; até lá, espera em `catalog/content/awaiting-art.ts`.

- **Coleções de evento**: peças à venda só enquanto um evento dura, seja uma data conhecida (Natal) ou algo que
  inventarmos na hora. Têm início e fim iguais para todos, e quem comprou fica com a peça para sempre.
  - **Onde**: em um lugar só, que some com o evento: a primeira seção da loja, com o prazo à vista, e o símbolo dele, com o nome, no canto
    da tela que leva direto a ela. Dois eventos juntos dividem essa seção, em abas. Fora dela, a peça só aparece no Baú e, se for
    piso, parede ou porta já comprada, na Reforma.
  - **Quem vê**: a partir do nível da primeira peça. Antes disso, o jogador está aprendendo o jogo.
  - **Decoram durante o evento**, um pouco mais que uma peça permanente do mesmo preço. Depois, cada uma vale 1 ponto (o
    trenó, 3; a poltrona e a porta, 2): fica de lembrança. Não formam conjuntos, porque a época já é o bônus delas. O card mostra um relógio ao lado dos pontos, e a tooltip, "Decoração: 10
    até 6 de janeiro, depois 1".
  - **Crescem com o nível**: do 15 em diante, os pontos e o preço em moedas são multiplicados por `(nível / 15)²` (×4 no nível 30), para o
    evento valer a pena para todo mundo. Conta o nível de agora, não o da compra; em uma visita, o do dono da sala. O preço em Diamantes não muda, e a
    venda devolve metade do preço de até o nível 15.
  - **Peça de repetir** (pisca-pisca): barata, vale pouco, e **todas as iguais contam** enquanto o evento dura, para dar
    para enfeitar a lanchonete inteira. Quem limita é a parede. Depois, volta a regra das 2 iguais.
  - Não entram nos parabéns de nível nem nos desafios sorteados.
  - Podem voltar: basta mudar as datas.

  **Natal** (até 6 de janeiro de 2027), com uma missão especial (§7) que paga os Diamantes do trenó:

  | Peça | Nível | Preço até o nível 15 | Decoração no evento, até o nível 15 |
  |---|---|---|---|
  | Pilha de presentes | 7 | 2.000 moedas | 6 |
  | Árvore de Natal | 8 | 6.000 moedas | 10 |
  | Guirlanda (parede) | 9 | 3.000 moedas | 2 |
  | Meias penduradas (parede) | 10 | 5.000 moedas | 4 |
  | Trenó do Papai Noel | 11 | 8 Diamantes | 16 |
  | Pisca-pisca (parede, as luzes piscam) | 12 | 2.500 moedas | 2 cada, todos contam |
  | Poltrona do Papai Noel | 14 | 15.000 moedas | 12 |
  | Porta com guirlanda | 15 | 25.000 moedas | 12 |

- **Peças de luxo**: do nível 21 ao 30, a loja libera uma em quase todo nível, em moedas
  (2,9 milhões ao todo), e do 24 em diante também a coleção Gala. É um destino das moedas entre uma
  ampliação e outra (§8), e quase não acelera o jogo. Entre clientes a mais e o que cada um paga, com os garçons do nível, salão cheio e 5 estrelas, um enfeite vale o mesmo que
  2 a 7 clientes por hora; piso, parede ou porta, que tomam o lugar do anterior, 1 a 5. O fogão esmaltado cozinha como
  os outros do mesmo nível. A peça paga em Diamantes decora mais que as outras do seu tipo que liberam até alguns níveis depois; como o jogo
  não tem fim, as de níveis bem mais altos podem passar dela.

## 9. Jogador novo

Recebe a lanchonete de 10×10 com 2 fogões, 2 balcões, 2 mesas com 4 cadeiras,
1 vaso, 1 garçom, 5.000 moedas, 5 Diamantes e reputação de 3 estrelas
(`STARTING_STATE`). O estado do jogo é criado no primeiro acesso à tela de
jogo, não no cadastro.

## 10. Contas

- v1: usuário + senha, cadastro aberto, sessão em cookie httpOnly.
- **Perfil** (clicando no avatar, no canto da tela), que também tem o botão de sair e o de rever as novidades da última versão. Livre para mudar quando quiser e sem custo:
  - **Nome da lanchonete**, até 30 caracteres. É o que aparece no topo, na cidade e no painel de vizinhos.
    Sem nome, é "Lanchonete de <nome do jogador>"; na placa da cidade, só o nome do jogador.
  - **Nome do jogador**: como os vizinhos o veem quando ele visita, pede ou ajuda. Não é o usuário, que serve
    para entrar e para o endereço da visita, e não muda.
  - **Avatar**: qualquer personagem do elenco que não seja garçom. Quem nunca escolheu já começa com um.
- Futuro: Discord, Google e provedores OAuth/OIDC customizados ligados à
  mesma conta.

## 11. Som

- Música de fundo: um loop instrumental leve de "café jazz" (swing, ~70 s,
  forma AABA), sintetizado no navegador, sem arquivos de áudio. Harmonia de
  turnaround comum do estilo; **melodia original do jogo**.
- Liga sozinha no primeiro clique/tecla (regra de autoplay dos navegadores),
  pausa com a aba escondida.
- **Sucesso**: uma fanfarra curta ao resgatar uma missão ou um desafio e ao subir de nível. Se o resgate também sobe de nível, toca uma vez só.
- **Dinheiro**: uma caixa registradora ("cha-ching") a cada cliente que come e paga na tela, mais baixa que a música. Quem paga junto toca uma
  vez só. Dinheiro que entra sem ninguém na cena (ausência, modo de edição) e a lanchonete de um vizinho não tocam.
- O botão "Som" no topo, ao lado do de tela cheia (que não aparece no iPhone, onde o navegador não deixa), liga e desliga a música e os efeitos,
  cada um por si; a escolha fica salva no navegador.
- Partitura e o que é comum ao gênero ou próprio da música: [music.md](music.md).

## 12. Vizinhos

- **Andar pela própria lanchonete**: o personagem do jogador (o avatar do perfil) entra pela porta quando o jogo abre. Clicar no chão
  leva até lá, e clicar em uma cadeira livre senta nela, sem abrir nada na frente (o cartão da cadeira abre clicando de novo). **Nenhum outro clique o move**,
  nem o que fecha um cartão ou menu aberto, e nada espera por ele. O dono entra e anda
  mesmo com ela fechada, no escuro. Quando o jogador visita alguém, ele sai da própria sala. É só presença: não atende, não limpa nem muda vendas.
- **Falar**: clicar no próprio personagem (ou Enter) abre um campo de até **120 letras**, e a frase aparece em um balão sobre a cabeça dele,
  na própria lanchonete e nas visitas, até na porta de uma fechada. Todos os jogadores que estão ali leem. Só a última frase de cada um
  aparece, por alguns segundos, e nada vira histórico: para deixar recado há as cartinhas. O iniciante (§7) fala a partir do nível 2
  **na própria lanchonete**, e **na dos outros a partir do nível 5**, junto com as cartinhas. Antes disso ele lê os balões, e o jogo diz em que nível libera.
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
- **Compartilhar** (na barra da visita e no perfil): entrega o link `/cafe/<usuário>`, uma página pública com a foto do salão, o nome, o dono, o
  nível e a nota. A foto aparece também na conversa onde o link é colado. Quem tem conta entra dali na lanchonete; quem não tem é convidado
  a montar a sua. A foto mostra os móveis, os pratos dos balcões e o dono de verdade; os clientes nas mesas são só enfeite.
- **Visitar** (`/play/visit/<usuário>`): mostra a lanchonete do vizinho como
  ela está *agora* (o salão dele é simulado até o momento), mas uma visita
  sozinha **não muda nada no jogo do dono**. Não dá para editar nem comprar no café dele.
- **Andar pela lanchonete**: o visitante entra pela porta com o seu avatar e anda clicando no chão (3 casas
  por segundo, desviando dos móveis). **Pedir e ajudar exigem ir até lá**: a mesa para pedir, uma casa livre ao lado do fogão
  ou da mesa (ou das cadeiras dela) para limpar, a própria casa da sujeira no chão. O servidor confere que ele chegou. Com o mouse em cima, só o que tem ação mostra um tooltip, dizendo o que o clique faz.
  Clicar no que não tem ação só mostra o que é, sem andar até lá.
- **Voltar para casa**: clicar na porta, com a lanchonete aberta ou fechada, no botão "Voltar" ou no próprio café na cidade.
- **O que se vê do vizinho**: nível e XP, estrelas e pontos de decoração, no mesmo lugar da própria tela.
- **O dono vê a visita acontecer**: com o jogo aberto, recebe um aviso e vê o avatar, com o nome do jogador,
  andando de verdade pela sala. Quem fecha a página ou fica 12 s sem dar notícia vai embora.
- **O dono está sempre lá**: com o jogo aberto, o visitante vê os passos dele de verdade, e os dos outros visitantes. Sem jogar, o personagem dele
  fica **parado**, perto dos fogões ou das mesas (ou onde estava, se parou de jogar durante a visita): só anda quando é ele mesmo jogando. Só não aparece com a
  lanchonete fechada ou enquanto visita outra. É só presença: não fala, não cozinha nem limpa. Vale também para os vizinhos do jogo.
- **Pedir comida**: o visitante clica numa cadeira ou mesa, senta e vê o cardápio, com um card para cada prato dos balcões;
  clicar num card pede 1 porção. Clicar direto num balcão faz tudo sozinho: senta no lugar livre mais perto e pede 1 porção. Um garçom
  leva o prato à mesa, à vista do dono e dos outros visitantes (só na cena: a venda vale na hora do pedido). A cadeira do
  visitante não recebe clientes; com o salão cheio, um cliente cede a dele. **Quem pediu só levanta depois de comer**: até lá não anda,
  não ajuda, não faz outro pedido nem volta para casa. Se a lanchonete fechar, ele sai mesmo assim. Paga o preço do cardápio (`porções × pricePerServing`), que vai
  para o dono. Cada porção dá **`10 × nível` XP ao visitante** e **`5 × nível` XP ao dono**,
  cada um pelo seu nível, seja qual for o prato. Não mexe na reputação nem conta para missões de evento
  (o XP vale normalmente para "alcançar nível"), mas conta para os desafios de vizinhança do visitante (§7).
- **Metade do balcão**: cada pedido leva no máximo metade das porções do
  balcão (arredondado para baixo), para sobrar comida aos clientes do dono
  (sem comida, cliente vai embora e a reputação cai, §6).
- **Lanchonete fechada** (§6): o visitante chega até a porta, mas **ela não abre**: ele espera na calçada, vendo a sala no escuro,
  e **não faz nenhuma ação**: não anda, não pede e não ajuda. Se ela fechar durante a visita, ele sai até a porta; quando abre, ele entra.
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
  para todos. Só aparece na visita: não é tarefa do dono nem tira nada dele. Cada uma limpa vale na reputação dele (§6) como **5 clientes satisfeitos**.
  Uma mesa com louça é limpa no primeiro clique; no seguinte, o visitante senta.
- **Avaliar**: clicar nas estrelas do vizinho dá 5 estrelas à lanchonete dele, **1 vez a cada 24 h por vizinho**, com ela
  aberta. Vale na reputação (§6) como **50 clientes satisfeitos** e dá **`15 × nível` XP** a quem avalia. Só existe avaliação positiva.
- **Cartinhas**: todo café tem uma **caixa de correio** na calçada, perto da porta. Na visita, clicar nela abre uma folha de papel para
  escrever ao dono; pelo painel "Vizinhos" dá para escrever a qualquer um, de qualquer lugar. A carta vai pelo correio: não exige
  andar até lá nem lanchonete aberta.
  - **Escrever libera no nível 5** (pouco mais de 1 h de jogo), e os parabéns do nível avisam. Antes disso, dá para receber e ler, mas não
    para responder: no lugar dos botões, o jogo diz em que nível libera.
  - **Só o dono lê.** Com carta nova, a caixa dele fica aberta, com os envelopes para fora e a bandeirinha levantada, e o jogo avisa quem
    escreveu. Clicar nela mostra as cartas: as novas primeiro, até 30. Dali dá para responder.
  - **Conversa.** A folha mostra as outras cartas trocadas com aquele vizinho, dos dois lados e a mais recente primeiro (até 30). Ao ler, ficam
    embaixo da carta; ao escrever, em cima do papel em branco, começando pela que está sendo respondida. Carta que o jogador ainda não
    abriu não aparece ali, e quem mandou nunca vê se a sua foi lida.
  - Até **280 letras**, com linhas e emojis. Cada pessoa pode ter **5 cartas sem ler** na mesma caixa; depois, espera o dono ler alguma.
    Contra abuso, cada jogador manda no máximo **50 cartas a cada 24 h**, somando todos os vizinhos.
  - Não dá moedas nem XP. Quem visita não vê se o vizinho tem carta. O iniciante (§7) só abre a caixa a partir do nível 2.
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
  - **Sempre no auge**: balcões cheios, fogões cozinhando, 5 estrelas e clientes entrando. Nada acaba, estraga, fecha nem muda de nota.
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

- Social, próximos passos: presentes (o baú, §8, pode recebê-los),
  garçons com nome/avatar de vizinhos.
- Presente por raspadinha completa (um enfeite, entregue no baú).
- **9º garçom** (ideia, ainda sem data): no nível 46, por 4 milhões de moedas, quando houver um personagem novo para a vaga. Por que
  esperar: [decisão](decisions/salao.md#2026-12-24--o-9º-garçom-fica-para-depois).
- **Segundo andar** (ideia, ainda sem data): a mesma casa ganha mais uma sala, entre os níveis 50 e 55, por 15 a 20 milhões de moedas. É a
  alternativa ao segundo restaurante, abaixo; convém existir antes de alguém chegar ao nível 50.
- **Segundo restaurante** (ideia, ainda sem data): a última ampliação libera no nível 32, a última vaga de garçom, no 39, e o último
  conforto, no 43. Dali em diante a casa não cresce mais, e sobram moedas. Entre os **níveis 50 e 55**, o jogador poderia abrir outra casa e gerenciar as duas.
  - **Recomeça em cada casa**: sala, ampliações, móveis, fogões, balcões, garçons, reputação e movimento. A casa nova começa com 3
    estrelas e tem a sua própria inauguração (§6).
  - **É do jogador e vale nas duas**: nível, XP, moedas, Diamantes, receitas, missões, raspadinha, Despensa e baú.
  - **Cada lugar tem uma regra própria**, para não ser uma cópia do primeiro. Exemplo: uma casa na serra, onde pratos longos
    rendem mais e basta uma visita por dia.
  - **Riscos a resolver antes**: virar tarefa em dobro a cada visita; o recomeço ser curto, porque tudo já está liberado (de 10×10 a
    20×20 são 5,2 milhões de moedas); e o XP das duas casas acelerar os níveis. Pede preços próprios e simulação.
  - **Em aberto**: qual casa os vizinhos visitam (§12).
