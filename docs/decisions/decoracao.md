# Decisões: Móveis, decoração e editor

[Índice de decisões](../decisions.md). Mais recente no topo.

## 2026-12-22 — A loja mostra só a próxima novidade de cada tipo

**Problema** (levantado pelo usuário): não havia onde ver o que cada nível libera, e a loja mostrava tudo
de uma vez. No nível 1, 67 das 72 peças apareciam bloqueadas.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Seções por tipo | O que já liberou e a próxima novidade daquele tipo. Bloqueadas à vista no nível 1: 67 → 11; no 10: 54 → 11 | Menos ruído, e sempre há algo a esperar. Só os itens do nível seguinte (ideia inicial) descartado: os níveis 6, 9, 15, 19 e 20 não liberam peças, e quase toda seção ficaria sem prévia |
| Linhas | Continuam mostrando todas as peças | É onde se planeja e se vê a peça de luxo que está longe |
| Já comprado | Piso, parede e porta comprados aparecem sempre e podem ser usados, mesmo se o nível deles subir | O servidor já permitia; a loja é que mostrava "Libera no nível N" |
| Próximo nível | A barra de XP abre um cartão com o que falta, a recompensa e o que o nível seguinte libera | Antes só se sabia depois de subir. Substitui em parte a revisão de 2026-12-22 em [A tela explica as mecânicas](interface.md#2026-12-21--a-tela-explica-as-mecânicas), que deixou XP e nível sem card: o cartão volta, mas só com o que vem a seguir, sem explicar como se ganha XP. Lista com todos os níveis descartada: estragaria a surpresa e seria longa |

## 2026-12-22 — Linhas de estilo e enfeites de parede

**Problema** (levantado pelo usuário): as peças bonitas eram soltas, cada uma de um
estilo. A cadeira de veludo vermelho não tinha mesa que combinasse, e nada
podia ser pendurado nas paredes.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Linhas | 6: Caseira, Clássica, Retrô, Industrial, Indiana e Gala. Campo `line` obrigatório em móveis, pisos, paredes e portas; um teste exige uma peça de cada tipo por linha | As peças que já existiam viraram o começo de cada linha, e as novas completam o que faltava |
| Novidades por nível | Um conjunto (3+ peças da linha no mesmo nível) conta como uma | Com o limite de 4 por nível, espalhar 37 peças faria a mesa chegar muito depois da cadeira. Aumentar o limite traria de volta o excesso |
| Níveis | Clássica 11, Retrô 14, Industrial 16, Indiana 18, Gala 24 | Níveis com folga, junto de uma peça da mesma linha que já liberava ali. O que já existia não mudou de nível nem de preço |
| Parede | Novo tipo `wall_decor`, na mesma tabela dos móveis: `(x, y)` é a casa ao pé da parede e a rotação diz qual (0 = direita, 90 = esquerda) | Sem migração, e comprar, mover, vender e desfazer são os mesmos. Descartado: tabela própria, que duplicaria tudo isso |
| Preço da parede | 150 a 240 moedas por ponto de decoração até o nível 18 | Não ocupa piso, como as portas (150 a 630). Um vaso custa 30 por ponto, mas toma o lugar de uma mesa |
| Bônus por linha completa | Fora | Não foi pedido, e obrigaria a decorar de um jeito só |
| Símbolos da linha Indiana | Só ofício e natureza: entalhe, latão, estampa de bloco, flores, elefante de tecido | Sem divindades nem símbolos religiosos usados como enfeite |

**Pendente:** a arte definitiva de 5 das 37 peças novas: portas industrial e indiana, tapeçaria
do elefante, espelho de gala e relógio de sol. Já estão na loja com a provisória (ver
[Arte provisória em SVG](arte.md#2026-12-22--arte-provisória-em-svg-enquanto-o-codex-está-sem-cota)). Peça futura sem arte espera em `catalog/content/awaiting-art.ts`, e um teste
avisa quando os arquivos chegarem. As costas das quatro cadeiras novas são provisórias: arte aprovada, recolorida por código.

**Arte antiga trocada:** o fogão industrial passou de cinza-azulado a ferro preto, para
não parecer o fogão simples, e o piso de mármore perdeu as manchas. Piso de madeira,
ladrilho, tijolinhos e parede listrada ganharam textura no lugar das cores chapadas.

**Efeito no equilíbrio:** nenhum número antigo mudou, e o teto de +50% da decoração
segue o mesmo. Fica mais fácil chegar a ele sem gastar piso, por mais moedas. Não foi simulado.

## 2026-12-22 — Portas compráveis, que contam como decoração

**Problema:** a porta vermelha com latão ficou bonita, mas destoava da
lanchonete simples do começo.

**Decisão** (pedida pelo usuário): a porta vira um estilo da lanchonete, como
piso e parede. Todos começam com uma porta simples de madeira; a vermelha foi
para a loja, junto de outros quatro modelos.

| Porta | Nível | Preço | Decoração |
|---|---|---|---|
| Simples | início | grátis | 0 |
| De fazenda | 5 | 900 moedas | +6 |
| Vermelha com latão | 8 | 2.500 moedas | +10 |
| Retrô | 11 | 5.000 moedas | +14 |
| De vitral | 14 | 10.000 moedas | +18 |
| De gala | 18 | 20 Grãos de Ouro | +25 |

**Por que tão caras:** a porta não ocupa piso e só uma conta por vez, então é
um ganho que móvel nenhum dá. Vasos somam os mesmos pontos por muito menos
moedas, mas tomam lugar de mesas. O teto de 50% da decoração não mudou.

**Como:** `Surface` no catálogo passou a ser piso, parede ou porta; a posse
fica na mesma tabela (`cafe.owned_surfaces`) e a porta em uso em
`cafe.cafes.door_key`. Quem já jogava recebeu a porta simples.

**Alternativa descartada:** porta como móvel posicionável (exigiria regras de
parede na grade, e sempre haveria exatamente uma).

## 2026-12-22 — Editor de layout por manipulação direta

**Problema** (relatado pelo usuário): editar, girar, reposicionar e
selecionar era ruim. Mover pedia selecionar → "Mover" → clicar no destino,
nada indicava o que seria clicado, a área de clique era uma caixa maior que o
desenho, cada ação esperava o servidor e comprar 4 cadeiras pedia abrir a
loja 4 vezes.

**Decisão:** arrastar o móvel direto na cena, com contorno no que está sob o
mouse, clique pelo desenho (alfa do sprite), ações junto do selecionado,
atalhos, desfazer e compra em série. Regras em GDD §8.

**Mudanças otimistas só no layout:** mover, comprar e vender aparecem na hora
e vão ao servidor uma a uma, em ordem (`use-layout-queue`). O servidor segue
decidindo: mudança recusada some da tela com o motivo num aviso. O saldo do
HUD só muda com a resposta. Sem conexão, a fila guarda a mudança e tenta de
novo (repetir é seguro: a casa já está ocupada ou o item já saiu). As ações da
cozinha continuam esperando.

**Alternativas descartadas:** salvar tudo no "Concluir" (perde trabalho ao
fechar a aba e exige validar um lote inteiro); no toque, arrastar qualquer
móvel sem selecionar antes (com a lanchonete cheia não sobraria onde arrastar
a câmera).
