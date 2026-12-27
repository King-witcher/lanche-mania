# Decisões: Cena

[Índice de decisões](../decisions.md). Mais recente no topo.

## 2026-12-27 — Sala grande não encolhe os móveis ao abrir

**Problema:** o jogo abria sempre com a sala inteira na tela. Cada ampliação deixava móveis e personagens menores: em um
notebook, o piso ia de 101 px (10×10) para 57 px (20×20); no celular, de 35 px para 18 px, pequeno demais para o dedo.

**Decisão** (aprovada pelo usuário):

| Tema | Decisão | Motivo |
|---|---|---|
| Zoom ao abrir | No mínimo o que enquadra a 12×12, e nunca menos de 38 px por piso | O segundo limite é o que vale no celular |
| O que fica de fora | A frente e os lados; o fundo da sala nunca | É no fundo que a cozinha costuma ficar, e centralizada ela ia para baixo do HUD |
| Zoom do jogador | Lembrado em cada navegador, entre a sala inteira e 2× o zoom de abertura | Quem prefere ver tudo ajusta uma vez. Os limites evitam abrir longe ou perto demais por causa de uma olhada na cidade ou em um detalhe |
| Ampliação | Logo depois da compra, a sala inteira | A graça é ver o espaço novo |
| Girar o celular ou mudar a janela | Mantém o zoom e o meio da tela, se o jogador já mexeu na câmera | Antes voltava ao enquadramento inicial |

O limite para afastar continua o mesmo. As contas ficam em `play/ui/scene/framing.ts`.

**Alternativa descartada:** continuar abrindo com a sala inteira (mostra tudo, mas quem amplia passa a ver tudo menor).

## 2026-12-23 — Uma lotação leva a fila inteira

**Problema:** cada pessoa chamava um carro só para ela, e todos param na mesma vaga, um por vez e no ritmo do semáforo. Com a
lanchonete cheia, a fila crescia sem limite, passava da faixa amarela e abria uma segunda fileira. A cada passo da fila
as pessoas ficavam olhando de lado.

**Decisão** (pedida pelo usuário; muda como funciona a fila de 2026-12-22, em "Fundo da cena: um bairro com trânsito"):

- **Corrida dividida:** um carro leva até 2 pessoas. Com 3 ou mais na fila vem a **lotação**, um micro-ônibus com 6 lugares.
  Embarca um por vez, pela frente da fila, e o veículo sai quando enche ou quando não há mais ninguém esperando.
- **Fila com limite:** uma fileira só, de até 6 pessoas. Com ela cheia, quem sai da lanchonete vai a pé.
- **Faixa amarela do tamanho da fila:** as duas saem de `PICKUP_LINE` (`backdrop/city-plan.ts`), então não desalinham.
- **Parado, olha para a rua**, também depois de a fila andar.

**Alternativas descartadas:** mais vagas para carros (a rua continuaria presa no semáforo, com mais carros parados); só limitar a
fila (com movimento, quase todos iriam a pé).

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
