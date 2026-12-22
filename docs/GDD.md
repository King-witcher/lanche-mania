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
| **Moedas** | clientes pagando porções; recompensas de nível e missões | receitas, móveis, pisos/paredes, ampliações, garçons |
| **Grãos de Ouro** (premium) | só jogando: +1 por nível, algumas missões | apressar um prato; móveis especiais |

- Nunca há dinheiro real. Toda alteração de saldo gera uma linha no
  **extrato** (ledger) com motivo, para auditoria e depuração.
- Saldo nunca fica negativo: a compra falha se faltar saldo.
- Vender um móvel devolve 50% do preço (arredondado para baixo) na mesma
  moeda. Pisos e paredes não são reembolsáveis.

## 4. Cozinha (fogões)

Cada fogão tem um ciclo de estados, **derivado do tempo** (não há loop no
servidor):

```
vazio ──escolher receita (paga o custo)──▶ preparando
preparando ──clicar cada etapa──▶ (última etapa) ──▶ cozinhando
cozinhando ──(cookMs passou)──▶ pronto
pronto ──servir no balcão──▶ vazio       (+XP da receita)
pronto ──(freshMs passou)──▶ estragado
estragado ──limpar──▶ vazio              (sem reembolso)
```

- **Etapas de preparo**: cada receita tem de 1 a 4 etapas ("Moer os grãos",
  "Bater a massa"...). Cada clique conclui uma etapa; o progresso fica salvo.
  O cozimento só começa depois da última etapa.
- **Apressar**: com Grãos de Ouro, um prato cozinhando fica pronto na hora.
  Custo = `max(1, ceil(horas restantes))`.
- Receitas são liberadas por nível (catálogo).
- Balanceamento-alvo (uso doméstico, jogo casual): custo ≈ 30% do bruto
  (`porções × preço`), então todo prato vendido inteiro dá lucro; tudo
  sobrevive a um check-in de ~4 h, e a partir do misto quente o prato
  aguenta uma noite (~10 h) sem estragar.

## 5. Balcão

- Cada balcão guarda **um tipo de prato** e um número de porções.
- Servir um prato pronto exige um balcão vazio **ou** com o mesmo prato (as
  porções somam).
- Porções no balcão não estragam.
- Um balcão com porções não pode ser vendido.

## 6. Salão: clientes, garçons e reputação

Calculado no servidor de forma **determinística**, sempre que o jogador
sincroniza ou age, cobrindo o intervalo desde a última simulação (máximo de
7 dias; o que passar disso é ignorado).

- **Lugares**: cada cadeira vizinha (ortogonalmente) de uma mesa conta como 1
  lugar.
- **Decoração**: bônus = `min(50%, soma de decorScore × 1%)`.
- **Demanda** (clientes/hora) = `lugares × 6 × (0,3 + 0,7 × reputação/100) ×
  (1 + bônus de decoração)`.
- **Capacidade** dos garçons = `garçons × 40` clientes/hora. O fluxo real é
  `min(demanda, capacidade)`.
- Simulação em passos de 1 minuto, com acumulador fracionário persistido.
  Cada cliente que chega:
  - se há porção em algum balcão: consome 1 porção do balcão com **mais
    porções** (empate: o mais antigo), paga `pricePerServing`, reputação
    **+0,2**;
  - se não há comida: vai embora insatisfeito, reputação **−0,5**.
- Reputação vai de 0 a 100 e começa em 50.
- Garçons são contratados com moedas: preço `200 × garçons atuais`, limite
  `min(6, 1 + floor(nível / 3))`.
- O navegador mostra clientes e garçons andando de forma **cosmética**: a
  cada sincronização, encena os clientes que o servidor simulou (até 8
  servidos e 2 insatisfeitos por vez). O cliente senta e pede o prato; o
  garçom busca no balcão, leva à mesa, o cliente come e sai. Sem garçom ou
  sem cliente simulado, ninguém aparece. A animação nunca altera estado.

## 7. Progressão

- XP vem de servir pratos no balcão e de missões.
- XP total para alcançar o nível N = `8 × (N² − 1)`; nível máximo 30.
- Subir de nível dá `50 × N` moedas e 1 Grão de Ouro, e libera receitas,
  móveis, superfícies, garçons e ampliações.
- **Missões** formam uma corrente: uma missão fica ativa quando a anterior
  foi resgatada. O progresso conta só eventos que acontecem enquanto ela
  está ativa (exceto "alcançar nível" e "ampliar", que olham o estado
  atual). Recompensa é resgatada manualmente.

## 8. Lanchonete: layout, decoração e ampliação

- Grade quadrada isométrica, começa 10×10 e amplia até 20×20 (catálogo
  `EXPANSIONS`, cada tier pede nível e moedas). Ampliar mantém os móveis
  nas mesmas coordenadas.
- Móveis ocupam `width × depth` tiles; rotações de 90° trocam as dimensões.
  Não podem sair da grade nem se sobrepor.
- Modo edição: comprar e posicionar, mover, girar, vender.
- Piso e parede são estilos globais da lanchonete, comprados uma vez e
  trocados à vontade entre os já comprados.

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

## 12. Fora da v1 (preparado para depois)

- Social: vizinhos, visitar a lanchonete do outro, presentes, contratar
  amigos como garçons. Por isso tudo é indexado por `player_id` e a tela de
  jogo recebe um snapshot que poderia ser de outro jogador.
- Eventos sazonais e itens limitados.
- Arte final (hoje: placeholders desenhados por código; troca via
  `visual.sprite` no catálogo).
