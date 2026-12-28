import type { PatchNoteKind, Release } from "../release-types";
import { EARLY_RELEASES } from "./early-releases";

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
    version: 15,
    date: "2026-12-28",
    title: "A ceia está servida",
    notes: [
      {
        kind: "new",
        title: "Pratos de Natal no cardápio",
        text: "Panetone, peru e um tronco de chocolate, só até 6 de janeiro. Corra para o fogão: depois, só no próximo Natal!",
        items: ["panetone", "peru_de_natal", "tronco_de_natal"],
      },
      {
        kind: "new",
        title: "Nada mais estraga no fogão",
        text: "Volte quando quiser: o prato pronto espera por você, sem pressa e sem perder nenhuma fornada.",
        icon: "gm-icon-clock",
      },
    ],
  },
  {
    version: 14,
    date: "2026-12-27",
    title: "Boa conversa, boa companhia",
    notes: [
      {
        kind: "new",
        title: "Conversar ficou mais gostoso",
        text: "As falas esperam você ler antes de sumir. E, quando um vizinho não está jogando, você vê: o personagem dele dorme.",
        icon: "gm-icon-send",
      },
      {
        kind: "new",
        title: "Passeie com um amigo",
        text: "Combinem de ir à lanchonete de qualquer vizinho: lá, vocês se veem andar, conversar e comer.",
        icon: "gm-icon-customers",
      },
      {
        kind: "balance",
        title: "Presentes para todos no mesmo dia",
        text: "Acabou a espera de 3 dias entre um presente e outro. Só para o mesmo vizinho é que continua 1 por semana.",
        pictures: ["buque_na_lata", "globo_de_neve", "caixa_de_bombons"],
      },
      {
        kind: "balance",
        title: "Um dia de folga na raspadinha",
        text: "Faltou um dia? O cartão espera por você. Ele só volta ao começo se você faltar dois seguidos.",
        icon: "gm-icon-scratch-card",
      },
    ],
  },
  {
    version: 13,
    date: "2026-12-27",
    title: "Alguém lembrou de você",
    notes: [
      {
        kind: "new",
        title: "Dê presentes aos vizinhos",
        text: "São lembranças que não estão na loja: só se ganha de alguém. Embrulhe uma, escreva um recado e veja a surpresa.",
        items: ["pinguim_de_geladeira", "capivara_de_boia", "urso_gigante"],
      },
    ],
  },
  {
    version: 12,
    date: "2026-12-27",
    title: "Tudo servido num gesto só",
    notes: [
      {
        kind: "new",
        title: "Passe o dedo e sirva tudo",
        text: "Aperte em um fogão com prato pronto e arraste pelos outros: todos pulam para o balcão, um atrás do outro.",
        pictures: ["pao_de_queijo", "brigadeiro", "coxinha"],
      },
      {
        kind: "balance",
        title: "Natal com o mesmo preço para todos",
        text: "As peças de Natal não ficam mais caras com o seu nível. Pagou a mais? A diferença já voltou para você.",
        pictures: ["arvore_natal", "poltrona_papai_noel", "guirlanda_natal"],
      },
    ],
  },
  {
    version: 11,
    date: "2026-12-25",
    title: "Uma casa bem falada",
    notes: [
      {
        kind: "new",
        title: "Popularidade: mais gente, mais gorjeta",
        text: "Nota, decoração e conforto aumentam a popularidade da casa. Quanto maior ela for, mais clientes vêm e mais moedas e XP cada um deixa. Clique nos clientes por hora, no topo da tela, para ver a sua.",
        character: "aurora",
      },
      {
        kind: "new",
        title: "A nota agora vem do cardápio",
        text: "Com 3 pratos diferentes no balcão, a nota vai até 4 estrelas; com 10, até 5. Ela sobe em algumas horas e cai mais devagar. No Cardápio, a aba “Para variar” mostra o que ainda falta servir.",
        character: "dalva",
      },
      {
        kind: "new",
        title: "Decore do seu jeito",
        text: "Cadeira cara ou barata, agora decora igual. Vale para tudo, menos as peças simples do começo. As coleções ricas baixaram de preço, e quem já tinha recebeu a diferença. E chegaram a cadeira e o balcão de fazenda!",
        items: ["cadeira_fazenda", "balcao_fazenda"],
      },
      {
        kind: "new",
        title: "Conforto para a casa toda",
        text: "Wi-Fi, ar-condicionado, música ao vivo: são 16 melhorias, a partir do nível 12, e cada uma soma 5% de popularidade. As do seu nível já vieram de presente! As próximas estão na Loja, em Mesas e cadeiras.",
        pictures: ["wifi", "ar_condicionado", "musica"],
      },
      {
        kind: "new",
        title: "Troque tudo de uma vez",
        text: "Clique com o botão direito em uma cadeira, mesa, balcão ou fogão e troque só aquele ou todos os iguais. Em “Ver na sala”, confira antes de pagar. E o Cardápio agora fica aberto até você encher todos os fogões.",
        pictures: ["cadeira_retro", "mesa_retro", "piso_xadrez"],
      },
      {
        kind: "balance",
        title: "A lanchonete não fecha mais",
        text: "Não precisa mais agendar o fechamento. Se a comida acabar, a porta mostra “Já volto”: ninguém entra, ninguém reclama e a nota fica onde está. É só servir de novo que os clientes voltam.",
        pictures: ["porta_simples", "cafe_coado", "pao_na_chapa"],
      },
      {
        kind: "balance",
        title: "Pratos para render dão menos XP",
        text: "Nos pratos do nível 16 em diante, são uns 25% a menos por porção. As moedas não mudam. Deixe esses para quando for sair, e faça os rápidos e os especiais para subir de nível.",
        pictures: ["estrogonofe", "baiao_de_dois", "leitao_a_pururuca"],
      },
    ],
  },
  {
    version: 10,
    date: "2026-12-24",
    title: "Um Natal do seu tamanho",
    notes: [
      {
        kind: "new",
        title: "Passeie e fale na sua lanchonete",
        text: "Clique no chão para andar e no seu personagem para falar. Quem estiver visitando vê e responde!",
        character: "caique",
      },
      {
        kind: "new",
        title: "Conforto da casa",
        text: "A partir do nível 28, melhore todas as cadeiras e ganhe mais. O aparador dos balcões saiu, e as moedas dele voltaram!",
        items: ["cadeira_estofada", "cadeira_gala", "cadeira_classica"],
      },
      {
        kind: "new",
        title: "Novas cores para o palácio",
        text: "O mármore xadrez agora vem em cinco cores, e a parede de palácio, em duas. Quem já comprou ganha todas!",
        items: ["piso_marmore_xadrez", "piso_marmore_xadrez_azul", "parede_palacio_verde"],
      },
      {
        kind: "balance",
        title: "O Natal cresce com você",
        text: "Do nível 15 em diante, as peças de Natal decoram mais a cada nível. O preço em moedas também sobe.",
        items: ["arvore_natal", "treno_papai_noel", "poltrona_papai_noel"],
      },
      {
        kind: "balance",
        title: "Começo com mais movimento",
        text: "Terceiro balcão já no nível 2, terceiro fogão no 4, e pão na chapa e brigadeiro prontos em até 20 minutos.",
        items: ["balcao_madeira", "pao_na_chapa", "brigadeiro"],
      },
    ],
  },
  {
    version: 9,
    date: "2026-12-24",
    title: "Cartas, temaki e gente nova",
    notes: [
      {
        kind: "new",
        title: "Cartinhas para os vizinhos",
        text: "Clique na caixa de correio de um vizinho e escreva para ele. Quando a sua levantar a bandeirinha, chegou carta!",
      },
      {
        kind: "new",
        title: "Quinze pratos novos no cardápio",
        text: "Mate gelado, samosa, coxinha de pato, leitão... e comida japonesa, com shoyu na Despensa para acompanhar.",
        items: ["temaki", "combinado_do_chef", "shoyu"],
      },
      {
        kind: "new",
        title: "Seis clientes novos",
        text: "Dona Amarela reclama de tudo, e Célia jura que não é crítica de comida. Descubra quem são os outros quatro!",
        character: "amarela",
      },
    ],
  },
  {
    version: 8,
    date: "2026-12-24",
    title: "Casa cheia, vizinhança limpa",
    notes: [
      {
        kind: "new",
        title: "Balcões com aparador",
        text: "Do mármore em diante, cada balcão deixa um garçom atender mais lugares. E dá para trocar sem tirar a comida!",
        items: ["balcao_marmore", "balcao_retro", "balcao_gala"],
      },
      {
        kind: "new",
        title: "Dê uma geral no vizinho",
        text: "Limpe o chão e as mesas dos vizinhos enquanto a sua comida não sai. Ajudar, comer e dar 5 estrelas valem muito mais XP!",
      },
    ],
  },
  {
    version: 7,
    date: "2026-12-23",
    title: "Puxe uma cadeira",
    notes: [
      {
        kind: "new",
        title: "Coma à mesa no vizinho",
        text: "Sente, escolha no cardápio e o garçom leva o prato até você. Gostou? Clique nas estrelas e dê nota 5!",
        items: ["cadeira_madeira", "mesa_quadrada", "cafe_coado"],
      },
      {
        kind: "new",
        title: "Sete pratos do nível 36 ao 42",
        text: "Acarajé, barreado, floresta negra... e a paella, que alimenta 380 pessoas de uma vez.",
        items: ["acaraje", "floresta_negra", "paella"],
      },
      {
        kind: "new",
        title: "Gib assado, direto da arena",
        text: "Um naco de carne com osso, dourado em 5 minutos. Quem já saiu voando em pedaços vai reconhecer.",
        items: ["gib_assado"],
      },
      {
        kind: "balance",
        title: "Sala bonita vale mais",
        text: "Além de trazer clientes, agora ela faz cada um pagar mais e dar mais XP. E as peças caras decoram muito mais.",
        items: ["cadeira_classica", "parede_palacio", "porta_palacio"],
      },
      {
        kind: "balance",
        title: "Moedas ou XP? Você escolhe",
        text: "Agora cada prato tem seu forte: uns pagam mais, outros fazem subir de nível mais rápido. Compare no Cardápio!",
        items: ["bolo_de_cenoura", "estrogonofe", "arroz_doce"],
      },
      {
        kind: "balance",
        title: "Moedas e XP com um zero a mais",
        text: "Saldo, preços e XP ganharam um zero (Diamantes, não). E, do nível 11 em diante, subir de nível paga bem mais.",
      },
    ],
  },
  {
    version: 6,
    date: "2026-12-23",
    title: "A lanchonete com a sua cara",
    notes: [
      {
        kind: "new",
        title: "Três coleções novas",
        text: "A Clássica virou um palácio, a Jardim é uma estufa, e a Moderna cabe no começo. As peças clássicas de antes viraram Bistrô.",
        items: ["cadeira_classica", "cadeira_jardim", "cadeira_moderna"],
      },
      {
        kind: "new",
        title: "Escolha a cor",
        text: "Cadeiras, mesas, pisos e paredes em várias cores. Pintar os móveis é grátis, e o piso já vem com todas.",
        items: ["cadeira_madeira_azul", "cadeira_estofada_verde", "piso_xadrez_vermelho"],
      },
      {
        kind: "new",
        title: "Onze pisos novos",
        text: "Da toalha de piquenique ao mármore xadrez: tem piso novo do nível 1 ao 36.",
        items: ["piso_marmore_xadrez", "piso_mosaico", "piso_calcada"],
      },
      {
        kind: "new",
        title: "Dez paredes novas",
        text: "Bolinhas, azulejo de metrô, jardim vertical e até ipês em flor: tem parede nova do nível 4 ao 40.",
        items: ["parede_ipes", "parede_jardim_vertical", "parede_metro_verde"],
      },
    ],
  },
  {
    version: 5,
    date: "2026-12-23",
    title: "Natal na lanchonete",
    notes: [
      {
        kind: "new",
        title: "O Natal chegou à lanchonete",
        text: "Árvore, trenó, porta com guirlanda e pisca-pisca que pisca de verdade, para encher as paredes. Só até 6 de janeiro!",
        items: ["arvore_natal", "pisca_pisca", "porta_natal"],
      },
      {
        kind: "new",
        title: "Missão especial de Natal",
        text: "Sirva clientes até o Dia de Reis e ganhe moedas e 8 Diamantes: o preço do trenó!",
        items: ["treno_papai_noel"],
      },
      {
        kind: "balance",
        title: "As maiores ampliações custam menos",
        text: "A do nível 15 foi de 40 para 30 mil moedas, e a do nível 20, de 100 para 80 mil.",
      },
    ],
  },
  {
    version: 4,
    date: "2026-12-23",
    title: "Um toque de canela",
    notes: [
      {
        kind: "new",
        title: "Tempero também vai na bebida",
        text: "Canela no milk-shake, cravo no suco de laranja: os temperos doces agora fazem algumas bebidas pagarem mais.",
        items: ["cafe_coado", "milk_shake", "suco_de_laranja"],
      },
    ],
  },
  {
    version: 3,
    date: "2026-12-23",
    title: "Uma pitada de tempero",
    notes: [
      {
        kind: "new",
        title: "Chegaram os temperos",
        text: "Tempere a comida do balcão e cada porção paga mais. Cada tempero rende ainda mais em alguns pratos: descubra quais!",
        items: ["cheiro_verde", "canela", "pimenta"],
      },
      {
        kind: "new",
        title: "Poções para quem tem pressa",
        text: "Use uma em um prato no fogo e corte até 3 horas de espera.",
        items: ["pocao_ligeira", "pocao_apressada", "pocao_relampago"],
      },
      {
        kind: "new",
        title: "Níveis sem fim e cinco pratos novos",
        text: "O nível 30 não é mais o limite: agora dá para subir para sempre. Do 31 ao 35, cada nível traz um prato.",
        items: ["limonada_suica", "escondidinho", "file_a_parmegiana", "chocolate_quente", "torta_holandesa"],
      },
      {
        kind: "new",
        title: "Uma visita ilustre",
        text: "Fique aberto com 5 estrelas por 6 horas seguidas e a Aurora vem comer. Ela deixa 1 Diamante de presente!",
        character: "aurora",
      },
    ],
  },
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
  ...EARLY_RELEASES,
];
