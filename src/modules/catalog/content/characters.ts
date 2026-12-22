import type { Character } from "../types";

/**
 * The cast. Voices, relations and looks: docs/characters.md (keep it in step).
 * Who they are goes far beyond where they come from or what they believe in:
 * give everyone a job, a hobby or a quirk before writing a line.
 */
export const CUSTOMERS: readonly Character[] = [
  {
    key: "teo",
    name: "Téo",
    role: "customer",
    personality: "Estudante sonolento que escreve poemas em guardanapos.",
    lines: {
      arrive: ["Cinco minutinhos de cochilo e eu peço.", "Alguém tem uma caneta? Veio uma rima."],
      enjoy: ["Isso aqui merece um poema.", "Acordei. Agora sim, acordei."],
      noFood: ["Balcão vazio... dá um poema triste."],
    },
  },
  {
    key: "nina",
    name: "Nina",
    role: "customer",
    personality: "Conserta de tudo e não consegue ficar parada.",
    lines: {
      arrive: ["Essa cadeira range? Eu conserto!", "Consertei três rádios hoje. Que fome!"],
      enjoy: ["Energia recarregada!", "Melhor que parafuso novo!"],
      noFood: ["Comida eu ainda não sei consertar."],
    },
  },
  {
    key: "osvaldo",
    name: "Seu Osvaldo",
    role: "customer",
    personality: "Carteiro aposentado. Não larga a Filomena, sua bicicleta.",
    travels: "bike",
    lines: {
      arrive: ["Estacionei a Filomena ali fora.", "Quarenta anos de pedal e o joelho nem reclama!"],
      enjoy: ["Com isso eu pedalo até a serra.", "No meu tempo de carteiro não tinha pausa assim."],
      noFood: ["Pedalei até aqui à toa, Filomena..."],
    },
  },
  {
    key: "bia",
    name: "Bia",
    role: "customer",
    personality: "Devora livros de mistério e desconfia de todo mundo.",
    lines: {
      arrive: ["Mesa com vista para a porta. Perfeito.", "Faltam só dois capítulos. Ninguém me conte o final!"],
      enjoy: ["O culpado é o cozinheiro: está bom demais.", "Pista número um: ninguém deixa migalhas."],
      noFood: ["O mistério da comida desaparecida..."],
    },
  },
  {
    key: "caique",
    name: "Caíque",
    role: "customer",
    personality: "Contador que treina para a maratona e puxa conversa com todo mundo.",
    lines: {
      arrive: ["Dez quilômetros antes do lanche. Tá pago!", "E aí, pessoal! Que dia bonito, hein?"],
      enjoy: ["Carboidrato é treino também!", "Mais um desses e eu bato meu recorde."],
      noFood: ["Vou correndo procurar outro lanche. Literalmente."],
    },
  },
  {
    key: "lourdes",
    name: "Dona Lourdes",
    role: "customer",
    personality: "Avó do Dudu e guardiã de um caderno de receitas secreto.",
    lines: {
      arrive: ["Que cheirinho bom! Quem está no fogão?", "Trouxe meu xale, vai que esfria."],
      enjoy: ["Hum... uma pitada a mais de canela, talvez.", "Está uma delícia, meu bem!"],
      noFood: ["Se soubesse, trazia um bolo de casa."],
    },
  },
  {
    key: "rubens",
    name: "Rubens",
    role: "customer",
    personality: "Marceneiro de cara fechada e coração mole.",
    lines: {
      arrive: ["Mesa boa. Madeira de verdade.", "Hum. Oi. Digo... olá, pessoal."],
      enjoy: ["Hum. Bom. Muito bom.", "Não estou chorando. É o vapor do prato."],
      noFood: ["Hum. Balcão bonito. Vazio, mas bonito."],
    },
  },
  {
    key: "aurora",
    name: "Aurora",
    role: "customer",
    personality: "Elegante até de galocha. Jura que sempre vai chover.",
    lines: {
      arrive: ["Guardem o que digo: hoje chove.", "Galocha combina com tudo, meu bem."],
      enjoy: ["Um lanche digno de um dia de chuva.", "Que capricho! Até o prato está elegante."],
      noFood: ["Eu sentia no ar que algo ia faltar. Achei que era sol."],
    },
  },
  {
    key: "dudu",
    name: "Dudu",
    role: "customer",
    personality: "Neto da Dona Lourdes. Faz mil perguntas por minuto.",
    lines: {
      arrive: ["Tem brigadeiro? E hoje, tem? E agora?", "Por que a porta abre pra dentro?"],
      enjoy: ["Posso repetir? Por que não?", "Isso é a melhor coisa do universo inteiro!"],
      noFood: ["Por que acabou? Quem comeu? Quantos?"],
    },
  },
  {
    key: "patricia",
    name: "Patrícia",
    role: "customer",
    personality: "Tem reunião em cinco minutos. Sempre.",
    lines: {
      arrive: ["Tenho exatamente cinco minutos!", "Sim, estou te ouvindo. Não, não é barulho de lanchonete."],
      enjoy: ["A reunião pode esperar. Isto aqui, não.", "Vou marcar este lanche na agenda. Todo dia."],
      noFood: ["Isto podia ter sido um e-mail."],
    },
  },
  {
    key: "alex",
    name: "Alex",
    role: "customer",
    personality: "Toca baixo numa banda que muda de nome toda semana.",
    lines: {
      arrive: ["Esta semana a banda se chama Pão na Chuva.", "Esse sininho da cozinha está em sol maior."],
      enjoy: ["Crocante. Isso aqui tem ritmo.", "Já sei o nome do disco novo: Segunda Porção."],
      noFood: ["Silêncio no balcão. Conceitual, mas dá fome."],
    },
  },
  {
    key: "waldir",
    name: "Seu Waldir",
    role: "customer",
    personality: "Rei do dominó da praça, segundo ele mesmo.",
    lines: {
      arrive: ["Chegou o campeão! Podem aplaudir.", "Hoje ganhei seis partidas. Ou foram sete?"],
      enjoy: ["Lanche de campeão!", "Bati! Quer dizer, comi."],
      noFood: ["Fiquei sem peça para jogar aqui."],
    },
  },
  {
    key: "kenji",
    name: "Kenji",
    role: "customer",
    personality: "Fotógrafo de casamentos. Chora em todos, até nos ensaios.",
    lines: {
      arrive: ["A luz desta janela está perfeita agora.", "Casamento ontem. Chorei mais que a noiva."],
      enjoy: ["Tão bom que esqueci de fotografar.", "Este merece virar capa."],
      noFood: ["Um balcão vazio também dá uma boa foto."],
    },
  },
  {
    key: "samir",
    name: "Samir",
    role: "customer",
    personality: "Livreiro que transforma qualquer pedido em uma longa história.",
    lines: {
      arrive: ["Essa mesa me lembra uma história...", "Boa mesa é a que tem lugar para mais um!"],
      enjoy: ["Minha avó aprovaria. E ela não aprovava ninguém.", "Isto merece uma história. Comprida."],
      noFood: ["Tudo bem. Toda boa história tem um contratempo."],
    },
  },
  {
    key: "oksana",
    name: "Oksana",
    role: "customer",
    personality: "Florista animada que dá nome a cada planta da loja.",
    lines: {
      arrive: ["Os girassóis chegaram hoje. Que alegria!", "Este cantinho está pedindo um vaso de flores."],
      enjoy: ["Que delícia! Vou contar para as minhas violetas.", "Floresci!"],
      noFood: ["Murchei um pouquinho..."],
    },
  },
  {
    key: "minji",
    name: "Min-ji",
    role: "customer",
    personality: "Ilustradora que desenha os outros clientes escondido.",
    lines: {
      arrive: ["Hoje o prazo é às seis. Dá tempo de um lanche.", "Ninguém se mexa... brincadeira. Mais ou menos."],
      enjoy: ["Já sei a cor da próxima página: esta aqui.", "Lanche bom conta como inspiração."],
      noFood: ["Vou ter que desenhar um lanche mesmo."],
    },
  },
  {
    key: "teresa",
    name: "Dona Teresa",
    role: "customer",
    personality: "Professora aposentada, católica e a voz mais afinada do coral.",
    lines: {
      arrive: ["Vim direto da missa. Olá, gente querida!", "O ensaio do coral abriu meu apetite."],
      enjoy: ["Que bênção de lanche!", "Nota dez, com estrelinha."],
      noFood: ["Não tem problema, meu bem. Volto mais tarde."],
    },
  },
  {
    key: "dalva",
    name: "Dalva",
    role: "customer",
    personality: "Enfermeira, umbandista e dona da horta mais cheirosa do bairro.",
    lines: {
      arrive: ["Oi, minha gente! Muita paz para esta casa.", "Saí do plantão e vim direto para cá."],
      enjoy: ["Comida feita com carinho a gente sente.", "Isso alimenta até a alma."],
      noFood: ["Acontece. Um bom descanso para a cozinha!"],
    },
  },
];

/** In hiring order. The name is stored with the hired waiter: never rename or reorder. */
export const WAITERS: readonly Character[] = [
  {
    key: "joana",
    name: "Joana",
    role: "waiter",
    personality: "Sabe de cor o pedido de todo mundo.",
    lines: {},
  },
  {
    key: "tiao",
    name: "Tião",
    role: "waiter",
    personality: "Trinta anos de bandeja, bigode impecável e nenhum copo quebrado.",
    lines: {},
  },
  {
    key: "marlene",
    name: "Marlene",
    role: "waiter",
    personality: "Canta bolero entre uma mesa e outra.",
    lines: {},
  },
  {
    key: "ze_carlos",
    name: "Zé Carlos",
    role: "waiter",
    personality: "Grandalhão, delicado e fã de rock.",
    lines: {},
  },
  {
    key: "cida",
    name: "Dona Cida",
    role: "waiter",
    personality: "Ninguém sai de barriga vazia no turno dela.",
    lines: {},
  },
  {
    key: "juninho",
    name: "Juninho",
    role: "waiter",
    personality: "Primeiro emprego e pressa de sobra.",
    lines: {},
  },
];
