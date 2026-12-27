import type { Release } from "../release-types";

/**
 * The first two days, before the game had release notes: written afterwards,
 * from the decisions and the code of the time. They count back from 0, so that
 * no browser takes them for something new.
 */
export const EARLY_RELEASES: readonly Release[] = [
  {
    version: 0,
    date: "2026-12-22",
    title: "Um objetivo novo todo dia",
    notes: [
      {
        kind: "new",
        title: "Desafios do dia",
        text: "Depois das primeiras missões, são três por dia, mais uma meta de alguns dias que paga em Diamantes.",
      },
      {
        kind: "new",
        title: "Fogões que evoluem",
        text: "Leve o seu até o nível 3: ele cozinha mais rápido e rende mais porções.",
        pictures: ["fogao_industrial", "fogao_industrial_2", "fogao_industrial_3"],
      },
      {
        kind: "new",
        title: "XP em dobro",
        text: "Troque Diamantes por XP em dobro nas próximas porções vendidas.",
      },
      {
        kind: "new",
        title: "Feche a porta quando precisar",
        text: "Vai sair e não deu tempo de encher o balcão? Feche a lanchonete: ninguém chega, e a sua nota fica onde está.",
        pictures: ["porta_simples"],
      },
    ],
  },
  {
    version: -1,
    date: "2026-12-22",
    title: "Gente com nome e história",
    notes: [
      {
        kind: "new",
        title: "Cada cliente é alguém",
        text: "São 26 pessoas com nome, jeito e prato favorito. Elas conversam, fazem amizade e têm lá as suas rixas.",
        character: "teresa",
      },
      {
        kind: "new",
        title: "Coleções para a sala toda",
        text: "Retrô, Industrial, Indiana, Gala: móveis, pisos e portas que combinam. E agora dá para pendurar enfeites na parede.",
        pictures: ["cadeira_retro", "cadeira_industrial", "cadeira_indiana"],
      },
      {
        kind: "new",
        title: "Cartão fidelidade",
        text: "Um carimbo e um prêmio por dia. Faltou? O cartão espera por você, e cada um completo melhora o próximo.",
      },
      {
        kind: "balance",
        title: "A reputação virou estrelas",
        text: "De 1 a 5, como em uma avaliação de verdade. Com 5 estrelas, chegam 20% mais clientes.",
      },
    ],
  },
  {
    version: -2,
    date: "2026-12-22",
    title: "Uma cidade na janela",
    notes: [
      {
        kind: "new",
        title: "Visite os vizinhos",
        text: "As lanchonetes deles aparecem do outro lado da rua. Entre, peça um prato, ajude na cozinha e marque as favoritas.",
      },
      {
        kind: "new",
        title: "Um bairro em volta",
        text: "Ruas, prédios, praças e trânsito: os clientes chegam de carro ou a pé, e a porta se abre para cada um.",
      },
      {
        kind: "new",
        title: "Portas para escolher",
        text: "Troque a porta simples por uma com a cara da casa. Ela também conta como decoração.",
        pictures: ["porta_fazenda", "porta_vermelha", "porta_retro"],
      },
    ],
  },
  {
    version: -3,
    date: "2026-12-21",
    title: "A lanchonete abre as portas",
    notes: [
      {
        kind: "new",
        title: "Do cafezinho à feijoada",
        text: "Escolha o prato, espere o tempo dele no fogo e sirva no balcão antes que estrague.",
        pictures: ["cafe_coado", "pao_de_queijo", "feijoada"],
      },
      {
        kind: "new",
        title: "Monte o salão do seu jeito",
        text: "Compre mesas, cadeiras e enfeites, arrume tudo como quiser e amplie a sala quando ela encher.",
        pictures: ["mesa_quadrada", "cadeira_madeira", "vaso_planta"],
      },
      {
        kind: "new",
        title: "A casa funciona sem você",
        text: "Pode fechar o jogo: os garçons continuam servindo, e as moedas esperam a sua volta.",
      },
    ],
  },
];
