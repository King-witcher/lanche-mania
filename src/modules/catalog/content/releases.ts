import type { PatchNoteKind, Release } from "../release-types";

export const PATCH_NOTE_KINDS: readonly PatchNoteKind[] = ["new", "balance", "improvement"];

/**
 * What changed for the player in each version, newest first. The skill
 * `commit-releases` adds the entries, from the files in patch-notes/.
 *
 *   {
 *     version: 2,
 *     date: "2027-01-15",
 *     title: "Sabores da Índia",
 *     notes: [{ kind: "new", title: "Samosa no cardápio", text: "Rende bastante e aguenta a noite no balcão.", items: ["samosa"] }],
 *   },
 */
export const RELEASES: readonly Release[] = [
  {
    version: 2,
    date: "2026-12-23",
    title: "Sala bonita, prato caprichado",
    notes: [
      {
        kind: "balance",
        title: "Móveis bonitos valem mais que enfeite repetido",
        text: "Cadeiras, mesas e balcões agora dão o dobro de decoração, e quase todo enfeite de luxo vale mais. De cada enfeite, só 2 iguais contam (antes eram 4): troque os repetidos por outros diferentes.",
        items: ["cadeira_estofada", "mesa_marmore", "balcao_marmore"],
      },
      {
        kind: "balance",
        title: "Pratos do nível 14 ao 25 pagam mais",
        text: "Pizza, estrogonofe, moqueca, baião de dois, picanha, cuscuz e bacalhoada vendem mais caro e dão mais lucro. A feijoada foi de 8 para 7 moedas por porção, e os ingredientes dela também baixaram.",
        items: ["estrogonofe", "baiao_de_dois", "bacalhoada"],
      },
      {
        kind: "improvement",
        title: "Desenhos novos na lanchonete",
        text: "Bianca, Renata, Malu, Farid, Zuleide, Breno, Otávio, Wesley e Ivo estão de cara nova. Os fogões e as cadeiras industrial, retrô, indiana e gala também foram redesenhados.",
        items: ["cadeira_indiana", "cadeira_gala", "fogao_retro"],
      },
    ],
  },
  {
    version: 1,
    date: "2026-12-23",
    title: "Fogões de outro nível",
    notes: [
      {
        kind: "new",
        title: "Evoluir fogões agora vale a pena",
        text: "Todo modelo ganha do simples: 10% menos tempo e 15% mais porções. No nível 2, 20% e 30%; no nível 3, 30% e 50%, com os ingredientes na mesma proporção. E evoluir custa bem menos: 1.500 moedas e depois 6.000.",
        items: ["fogao_industrial", "fogao_industrial_2", "fogao_industrial_3"],
      },
      {
        kind: "new",
        title: "Troque o fogão simples sem tirar do lugar",
        text: 'O simples não evolui mais. Toque nele e escolha "Trocar por um melhor": o novo modelo entra ali mesmo, até com um prato no fogo, já com o desconto do antigo. O primeiro modelo libera no nível 9.',
      },
      {
        kind: "new",
        title: "Fechar quando a comida acabar",
        text: "Vai sair e ainda há comida no balcão? Clique na porta e agende: a lanchonete vende tudo e fecha sozinha, sem perder reputação.",
      },
      {
        kind: "new",
        title: "Ande pela lanchonete dos vizinhos",
        text: "Na visita, seu personagem anda pela sala até o balcão ou o fogão, e o dono vê você chegar. Clique no seu avatar, no canto do topo, para escolher quem você é e dar um nome à sua lanchonete.",
      },
      {
        kind: "new",
        title: "Conjuntos de enfeites",
        text: "Alguns enfeites valem mais juntos: são 8 conjuntos, de +3 a +6 pontos. E misturar móveis não tira mais pontos: cada peça vale a própria nota, combine ou não com a sala.",
        items: ["jukebox", "relogio_retro", "letreiro_xicara"],
      },
      {
        kind: "balance",
        title: "Balcão vazio pesa mais na reputação",
        text: "Ficar sem comida agora pode tirar até 2 estrelas; antes era 1. Quando chega nesse limite, a lanchonete fecha sozinha e espera você reabrir.",
      },
      {
        kind: "improvement",
        title: "Saiba a hora de voltar",
        text: "O card de clientes por hora, no topo, mostra quanto a comida do balcão ainda dura e quanto falta para o próximo prato ficar pronto.",
      },
      {
        kind: "improvement",
        title: "Escolheu o prato, já está no fogo",
        text: "Acabaram os cliques de preparo: é só escolher a receita que ela começa a cozinhar.",
      },
    ],
  },
];
