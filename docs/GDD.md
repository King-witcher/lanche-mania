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
jogador offline. O loop é: **escolher receita → preparar (cliques) → esperar
→ servir no balcão antes de estragar → clientes consomem → moedas e XP →
comprar móveis, receitas e ampliações**.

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
| **Moedas** | clientes pagando porções (inclusive vizinhos, §12); ajudar vizinhos; recompensas de nível e missões | receitas, móveis, pisos, paredes e portas, ampliações, garçons, pedir comida no vizinho |
| **Grãos de Ouro** (premium) | só jogando: +1 por nível, algumas missões | apressar um prato; móveis especiais |

- Nunca há dinheiro real. Toda alteração de saldo gera uma linha no
  **extrato** (ledger) com motivo, para auditoria e depuração.
- Saldo nunca fica negativo: a compra falha se faltar saldo.
- Vender um móvel devolve 50% do preço (arredondado para baixo) na mesma
  moeda. Pisos, paredes e portas não são reembolsáveis.

## 4. Cozinha (fogões)

Cada fogão tem um ciclo de estados, **derivado do tempo** (não há loop no
servidor):

```
vazio ──escolher receita (paga o custo)──▶ preparando
preparando ──clicar cada etapa──▶ (última etapa) ──▶ cozinhando
cozinhando ──(cookMs passou)──▶ pronto
pronto ──servir no balcão──▶ vazio       (porções no balcão)
pronto ──(freshMs passou)──▶ estragado
estragado ──limpar──▶ vazio              (sem reembolso)
cozinhando ou pronto ──jogar fora──▶ vazio (sem reembolso)
```

- **Etapas de preparo**: cada receita tem de 1 a 4 etapas ("Moer os grãos",
  "Bater a massa"...). Cada clique conclui uma etapa; o progresso fica salvo.
  O cozimento só começa depois da última etapa.
- **Vizinho ajudando** (§12): um vizinho pode fazer uma etapa de preparo ou
  limpar um fogão estragado na sua cozinha.
- **Apressar**: com Grãos de Ouro, um prato cozinhando fica pronto na hora.
  Custo = `max(1, ceil(horas restantes))`.
- **Jogar fora**: um prato cozinhando ou pronto pode ser descartado para
  liberar o fogão, sempre com confirmação. Não devolve moedas nem Grãos de
  Ouro e não conta para missões de cozinhar (que contam ao servir).
- O balão em cima do fogão mostra **qual prato** está nele em todos os
  estados: preparando, cozinhando, pronto (✓) e estragado (cinza, ✕).
- Clicar num fogão com prato pronto serve direto; se todos os balcões estão
  com outro prato, abre o painel do fogão, que explica e oferece jogar fora.
- Receitas são liberadas por nível (catálogo).
- Balanceamento-alvo (uso doméstico, jogo casual): custo ≈ 30% do bruto
  (`porções × preço`; o café coado fica em ~17% de propósito, para acelerar
  o começo), então todo prato vendido inteiro dá lucro; tudo
  sobrevive a um check-in de ~4 h, e a partir do misto quente o prato
  aguenta uma noite (~10 h) sem estragar.

## 5. Balcão

- Cada balcão guarda **um tipo de prato** e um número de porções.
- Servir um prato pronto exige um balcão vazio **ou** com o mesmo prato (as
  porções somam).
- Porções no balcão não estragam: o prazo `freshMs` vale só para o prato
  pronto ainda no fogão.
- **Jogar fora**: o jogador pode descartar todas as porções de um balcão,
  sempre com confirmação e sem reembolso. Se era a única comida nos balcões,
  a confirmação avisa que a reputação vai cair (§6).
- Um balcão com porções não pode ser vendido, nem o último balcão ou o
  último fogão da lanchonete.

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
  delas). Cada cadeira conta uma vez.
- **Decoração**: bônus = `min(50%, soma de decorScore × 1%)`, somando os
  móveis e a **porta em uso** (§8).
- **Demanda** (clientes/hora) = `lugares × 6 × (0,3 + 0,7 × reputação/100) ×
  (1 + bônus de decoração)`.
- **Capacidade** dos garçons = `garçons × 40` clientes/hora. O fluxo real é
  `min(demanda, capacidade)`.
- Simulação em passos de 1 minuto, com acumulador fracionário persistido.
  Cada cliente que chega:
  - se há porção em algum balcão: consome 1 porção do balcão com **mais
    porções** (empate: o mais antigo), paga `pricePerServing`, reputação
    **+0,2**;
  - se não há comida: vai embora insatisfeito, reputação **−0,2** (o mesmo que
    o ganho: uma noite de balcão vazio não apaga um dia de serviço).
- Reputação vai de 0 a 100 e começa em 50.
- Garçons são contratados com moedas: preço `200 × garçons atuais`, limite
  `min(6, 1 + floor(nível / 3))`.
- O navegador mostra clientes e garçons andando de forma **cosmética**: a
  cada sincronização, encena os clientes que o servidor simulou (até 8
  servidos e 2 insatisfeitos por vez). O cliente chega de carro (ou
  a pé), abre a porta, senta e pede o prato; o garçom busca no balcão, leva à mesa, o
  cliente come, sai pela porta e vai embora de táxi, carro de aplicativo ou a pé. Sem garçom ou
  sem cliente simulado, ninguém aparece. A animação nunca altera estado.
- **Cada pessoa tem nome e personalidade**: são 18 clientes e 6 garçons
  (quem é cada um: [characters.md](characters.md)). O garçom contratado tem sempre a mesma
  cara, na cena e no painel "Equipe". Ninguém está em dois lugares ao mesmo
  tempo, e todos têm sua vez antes de alguém repetir, salvo quem vem
  encontrar um conhecido. Passar o mouse mostra o nome.
- **Conversas**: ao chegar, comer ou não achar comida, a pessoa às vezes solta
  uma fala própria. Quem está no salão também conversa: papo geral, histórias
  de amigos e rixas de brincadeira (balão vermelho), entre clientes, garçons
  ou os dois. Aparece **um balão por vez** no salão, e uma conversa só volta depois de
  8 min. Quem está conversando termina antes de ir embora.
- **Dona Teresa (católica) e Dalva (umbandista) são amigas**: de vez em quando
  uma pergunta da missa, a outra da gira, sempre com carinho e respeito. É
  uma conversa rara (no máximo uma a cada 25 min com o jogo aberto).
  Quando uma está no salão, há 25% de chance de o próximo cliente ser a outra: elas saem
  da missa e da gira em horários parecidos. Fé, origem e religião nunca
  são motivo de rixa nem de piada, e não são a única coisa que define alguém.
- **Agradecimentos**: ao terminar de comer, a pessoa às vezes agradece e um
  garçom responde. Dona Teresa abençoa ("Que Deus esteja com vocês!") e Dalva
  deseja axé ou saúda com "Saravá"; os garçons respondem às duas com o mesmo
  carinho, cada uma na sua fé.
- **Seu Osvaldo vem de bicicleta**: deixa a Filomena parada perto da porta e
  volta pedalando.
- Personagens e conversas são cosméticos: não mudam fluxo, preço nem reputação.
- **O pagamento aparece quando o cliente termina de comer**: as moedas e o XP
  sobem da cabeça dele e só então entram no saldo e na barra da tela (até lá,
  a tela também não deixa gastar esse dinheiro). O servidor já creditou a
  venda na sincronização. Abrir a edição soma na hora o que falta pagar. Quem
  não acha comida mostra "Sem comida!" e vai embora.
- **Só a ausência longa vira aviso**: quando a sincronização traz mais clientes
  do que a cena encena, um aviso curto resume as vendas dos demais, que entram
  no saldo na hora, e quantos foram embora sem comer.
- A tela **explica cada número**: passar o mouse ou tocar em nível,
  reputação e clientes/h abre um card com a conta e os valores do jogador
  (a demanda aparece como "procura"); em Moedas e Grãos, de onde vêm e para
  que servem; clicar num móvel diz o que ele faz (cadeira que não conta como
  lugar aparece em vermelho); ao posicionar cadeira ou mesa, a barra diz se
  vira lugar; o card de reputação e o aviso de ausência ligam a queda ao
  balcão vazio.

## 7. Progressão

- XP vem de **vender**: cada cliente que come uma porção dá **1 XP**
  (`XP_PER_CUSTOMER_SERVED`), inclusive com o jogador offline. Missões também
  dão XP. Cozinhar e pôr no balcão não dá XP: prato encalhado não conta.
- Vizinhos também dão XP, com limites (§12): comer na lanchonete de um
  vizinho (1 XP por porção para cada lado) e ajudar na cozinha dele.
- XP total para alcançar o nível N = `8 × (N² − 1)`; nível máximo 30.
- Subir de nível dá `50 × N` moedas e 1 Grão de Ouro, e libera receitas,
  móveis, superfícies, garçons e ampliações.
- **Missões** formam uma corrente: uma missão fica ativa quando a anterior
  foi resgatada. O progresso conta **tudo o que o jogador fez desde o
  começo**, também antes de ela abrir: pode abrir pela metade ou já
  concluída ("alcançar nível" e "ampliar" olham o estado atual). O que vem
  com a lanchonete não conta, e vender um móvel não desconta a compra.
  Recompensa é resgatada manualmente.

## 8. Lanchonete: layout, decoração e ampliação

- Grade quadrada isométrica, começa 10×10 e amplia até 20×20 (catálogo
  `EXPANSIONS`, cada tier pede nível e moedas). Ampliar mantém os móveis
  nas mesmas coordenadas: o canto do fundo fica parado e a sala avança 2 tiles
  nos dois lados da frente, sobre o jardim. O terreno de 20×20 é seu desde o
  começo, então a cidade em volta não muda.
- Móveis ocupam `width × depth` tiles; rotações de 90° trocam as dimensões.
  Não podem sair da grade nem se sobrepor.
- Modo edição: comprar e posicionar, mover, girar, vender. Mover e girar são
  grátis e podem ser desfeitos enquanto a edição está aberta; compra e venda não.
  - **Mouse:** arrastar move, clique seleciona, botão direito gira. Atalhos:
    `R` gira, `Delete` vende, `Ctrl+Z` desfaz, `Esc` volta um passo.
  - **Toque:** tocar seleciona e arrastar o selecionado move; arrastar fora
    dele move a câmera.
  - Soltar onde não cabe devolve o móvel ao lugar de antes.
  - Comprar continua com outro igual na mão até o jogador parar ou o saldo
    não dar para mais um.
  - Cadeira encostada numa mesa se vira sozinha para ela, a não ser que o
    jogador a tenha girado enquanto a posiciona.
  - O piso sob cada cadeira mostra se ela conta como lugar (verde) ou não
    (vermelho), já contando com o móvel na mão. O salão fica vazio e em
    pausa (só visual) durante a edição.
- Balcão extra libera no nível 2 e fogão extra no nível 3: antes disso, o
  que aumenta a renda são lugares (a missão "Mais lugares" pede 2 cadeiras).
- Piso, parede e porta são estilos globais da lanchonete, comprados uma vez e
  trocados à vontade entre os já comprados.
- **Porta**: é a primeira coisa que o cliente vê, então a que está em uso soma
  bastante decoração (de +6 a +25, até metade do bônus máximo) sem ocupar
  piso. Em troca, custa mais que móveis com a mesma pontuação. Todos começam
  com a porta simples (+0); os outros modelos liberam a partir do nível 5, e
  o último é pago em Grãos de Ouro.

## 9. Jogador novo

Recebe a lanchonete de 10×10 com 2 fogões, 1 balcão, 2 mesas com 4 cadeiras,
1 vaso, 1 garçom, 500 moedas, 5 Grãos de Ouro e reputação 50
(`STARTING_STATE`). O estado do jogo é criado no primeiro acesso à tela de
jogo, não no cadastro.

## 10. Contas

- v1: usuário + senha, cadastro aberto, sessão em cookie httpOnly.
- Futuro: Discord, Google e provedores OAuth/OIDC customizados ligados à
  mesma conta.

## 11. Som

- Música de fundo: um loop instrumental leve de "café jazz" (swing, ~70 s,
  forma AABA), sintetizado no navegador, sem arquivos de áudio. Harmonia de
  turnaround comum do estilo; **melodia original do jogo**.
- Liga sozinha no primeiro clique/tecla (regra de autoplay dos navegadores),
  pausa com a aba escondida e tem botão "Música" no topo; a escolha fica
  salva no navegador.
- Partitura e o que é comum ao gênero ou próprio da música: [music.md](music.md).

## 12. Vizinhos

- **Todo jogador é vizinho de todos** (jogo caseiro, sem convites). O painel
  "Vizinhos" lista quem já abriu a lanchonete, com o nível.
- **Na cidade**: os cafés de até **8 vizinhos** aparecem do outro lado da rua,
  com placa de nome e nível; clicar em um leva à visita. O jogo não tem limite
  de vizinhos: quem não coube continua no painel. Durante a visita, o seu
  café aparece no lote do vizinho, como caminho de volta.
- **Favoritos** (estrela no painel, até 8): têm lote garantido, nos lugares
  mais próximos. Os lotes que sobram vão para quem jogou por último.
  Favoritar é particular (o vizinho não fica sabendo) e não dá bônus.
- **Visitar** (`/play/visit/<usuário>`): mostra a lanchonete do vizinho como
  ela está *agora* (o salão dele é simulado até o momento), mas uma visita
  sozinha **não grava nada**. Não dá para editar nem comprar no café dele.
- **Pedir comida**: o visitante clica num balcão do vizinho e come N
  porções. Paga o preço do cardápio (`porções × pricePerServing`), que vai
  para o dono. Cada porção dá **1 XP ao visitante** e **1 XP ao dono** (como
  qualquer cliente). Não mexe na reputação nem conta para missões de evento
  (o XP vale normalmente para "alcançar nível").
- **Metade do balcão**: cada pedido leva no máximo metade das porções do
  balcão (arredondado para baixo), para sobrar comida aos clientes do dono
  (sem comida, cliente vai embora e a reputação cai, §6).
- **Apetite** (limite do pedido): `5 + nível do visitante` porções por 24 h,
  somando todos os vizinhos. Janela móvel: cada pedido "volta" 24 h depois
  de feito. Sem apetite, não dá para pedir.
- **Ajudar**: num fogão do vizinho *preparando*, o visitante faz uma etapa;
  num *estragado*, limpa. Até **3 ajudas por vizinho a cada 24 h**. Cada
  ajuda dá ao visitante `10 + 2 × nível do visitante` moedas e 2 XP.
  Enquanto houver ajudas, esses fogões mostram "Ajudar" ou "Limpar" em destaque.
- **Avisos ao dono**: na próxima vez que o dono abre ou sincroniza o jogo,
  vê o que os vizinhos fizeram ("Ana comeu 4 porções de Coxinha aqui").
  Se o pedido fizer o dono subir de nível, a recompensa é paga, mas o aviso
  de "nível novo" não aparece; e o resumo de clientes do intervalo
  sincronizado pela ação do vizinho também não.
- Números em `catalog/content/neighbors.ts`; motivo do balanceamento em
  [decisions.md](decisions.md).

## 13. Fora da v1 (preparado para depois)

- Social, próximos passos: presentes (precisa de inventário de móveis),
  garçons com nome/avatar de vizinhos, recados.
- Eventos sazonais e itens limitados.
- Mais variedade de arte: pisos e paredes com textura (hoje desenhados por
  código).
