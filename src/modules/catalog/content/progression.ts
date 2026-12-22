import type { Expansion, LevelReward, Mission, Recipe } from "../types";

export const MAX_LEVEL = 30;

/** Up to here levels come fast, while the missions teach the basics. */
const LAST_QUICK_LEVEL = 4;

/**
 * Total XP needed to *reach* `level` (level 1 = 0 XP). The cubic part follows
 * the hall, which serves ten times more customers late in the game: without
 * it, whole levels of recipes went by in one visit.
 */
export function xpToReachLevel(level: number): number {
  if (level <= 1) return 0;
  return 8 * (level * level - 1) + 8 * Math.max(0, level - LAST_QUICK_LEVEL) ** 3;
}

/** Every this many unlock levels, a dish is worth 1 more XP per serving. */
const LEVELS_PER_EXTRA_XP = 10;

/**
 * XP comes from selling, not cooking: each customer who eats grants what the
 * dish is worth (GDD §7): 1 up to level 10, 2 up to 20, 3 up to 30. The hall
 * stops growing at level 21 (the last waiter), so without better dishes the
 * late levels would only get longer.
 */
export function xpPerServing({ unlockLevel }: Pick<Recipe, "unlockLevel">): number {
  return Math.ceil(unlockLevel / LEVELS_PER_EXTRA_XP);
}

export function levelRewardFor(level: number): LevelReward {
  return { coins: 50 * level, premium: 1 };
}

export const EXPANSIONS: readonly Expansion[] = [
  { tier: 0, size: 10, unlockLevel: 1, price: { currency: "coins", amount: 0 } },
  { tier: 1, size: 12, unlockLevel: 6, price: { currency: "coins", amount: 1_000 } },
  { tier: 2, size: 14, unlockLevel: 9, price: { currency: "coins", amount: 4_000 } },
  { tier: 3, size: 16, unlockLevel: 12, price: { currency: "coins", amount: 12_000 } },
  { tier: 4, size: 18, unlockLevel: 15, price: { currency: "coins", amount: 40_000 } },
  { tier: 5, size: 20, unlockLevel: 20, price: { currency: "coins", amount: 100_000 } },
];

/** The size the café may reach: its lot in the city is reserved from the start. */
export const MAX_CAFE_SIZE = Math.max(...EXPANSIONS.map((e) => e.size));

/** Waiters: start with 1; one more slot every 3 levels, up to 8 (level 21). */
export function maxWaitersForLevel(level: number): number {
  return Math.min(8, 1 + Math.floor(level / 3));
}

/** Price of hiring the next waiter, given how many are already hired. */
export function waiterHirePrice(currentWaiters: number): number {
  return 200 * currentWaiters ** 2;
}

/** Missions in progress at the same time. Finished ones waiting for the claim do not count. */
export const MISSION_SLOTS = 3;

/**
 * The guided path, opened in this order. Each mission teaches a single thing,
 * right when the level that unlocks it arrives. Missions may be inserted or
 * reordered freely: the player always gets the first ones not finished yet,
 * and totals count from the start of the game (GDD §7).
 */
export const MISSIONS: readonly Mission[] = [
  // level 1: cook, serve, seats
  {
    key: "primeiro_cafe",
    title: "O primeiro café",
    description: "Prepare um café coado no fogão e leve ao balcão.",
    tip: "Os clientes só comem o que está no balcão. Prato pronto não pode ficar esquecido no fogão.",
    goal: { type: "cook_recipe", recipeKey: "cafe_coado", count: 1 },
    reward: { coins: 30, premium: 0, xp: 5 },
  },
  {
    key: "primeiros_clientes",
    title: "Casa cheia",
    description: "Sirva 10 clientes.",
    tip: "Os garçons servem sozinhos, até com o jogo fechado. Cada cliente que come paga e dá XP.",
    goal: { type: "serve_customers", count: 10 },
    reward: { coins: 50, premium: 0, xp: 5 },
  },
  {
    key: "mais_lugares",
    title: "Mais lugares",
    description: "Compre 2 cadeiras e vire cada uma para uma mesa.",
    tip: "Mais lugares trazem mais clientes por hora. É o que mais aumenta a renda no começo.",
    goal: { type: "buy_furniture", kind: "chair", count: 2 },
    reward: { coins: 60, premium: 0, xp: 5 },
  },
  {
    key: "fornada",
    title: "Fornada",
    description: "Prepare 2 fornadas de pão de queijo.",
    tip: "Pão de queijo rende muitas porções: o balcão dura mais e cada porção vendida dá XP.",
    goal: { type: "cook_recipe", recipeKey: "pao_de_queijo", count: 2 },
    reward: { coins: 60, premium: 0, xp: 5 },
  },
  // level 2: decoration, dishes that hold while the player is away
  {
    key: "ambiente_agradavel",
    title: "Ambiente agradável",
    description: "Coloque 2 itens de decoração.",
    tip: "Cada ponto de decoração traz 1% mais clientes, até 50%.",
    goal: { type: "place_decor", count: 2 },
    reward: { coins: 100, premium: 1, xp: 5 },
  },
  {
    key: "para_render",
    title: "Para render",
    description: "Prepare um misto quente.",
    tip: "Vai sair um pouco? Deixe no fogão um prato demorado, que rende mais e espera por você.",
    goal: { type: "cook_recipe", recipeKey: "misto_quente", count: 1 },
    reward: { coins: 80, premium: 0, xp: 5 },
  },
  {
    key: "freguesia_da_rua",
    title: "Freguesia da rua",
    description: "Sirva 50 clientes.",
    tip: "Balcão vazio derruba a reputação, e reputação baixa traz menos gente. Reponha antes de acabar.",
    goal: { type: "serve_customers", count: 50 },
    reward: { coins: 100, premium: 0, xp: 5 },
  },
  // level 3: a second waiter, then the seats that keep them busy (one waiter looks after 7)
  {
    key: "nivel_tres",
    title: "Subindo de vida",
    description: "Chegue ao nível 3.",
    tip: "Cada nível libera pratos novos e uma novidade para a lanchonete.",
    goal: { type: "reach_level", level: 3 },
    reward: { coins: 150, premium: 1, xp: 0 },
  },
  {
    key: "reforco_na_equipe",
    title: "Reforço na equipe",
    description: "Contrate mais um garçom.",
    tip: "Cada garçom cuida de 7 lugares, e o seu está quase no limite. Com mais um, novas cadeiras continuam trazendo clientes.",
    goal: { type: "hire_waiter", count: 1 },
    reward: { coins: 150, premium: 1, xp: 10 },
  },
  {
    key: "mesas_completas",
    title: "Mesas completas",
    description: "Complete 4 cadeiras compradas e encoste nas mesas que você já tem.",
    tip: "Cada mesa aceita até 4 cadeiras, uma de cada lado. Sai mais barato do que comprar outra mesa.",
    goal: { type: "buy_furniture", kind: "chair", count: 4 },
    reward: { coins: 60, premium: 0, xp: 5 },
  },
  {
    key: "mesa_nova",
    title: "Mesa nova",
    description: "Compre mais uma mesa e complete 8 cadeiras compradas.",
    tip: "Deixe um corredor livre: o garçom precisa chegar até a mesa.",
    goal: { type: "buy_furniture", kind: "chair", count: 8 },
    reward: { coins: 100, premium: 0, xp: 5 },
  },
  {
    key: "prato_especial",
    title: "Prato especial",
    description: "Prepare um brigadeiro.",
    tip: "Os especiais pagam mais por porção, mas acabam logo. São bons para quando você está por perto.",
    goal: { type: "cook_recipe", recipeKey: "brigadeiro", count: 1 },
    reward: { coins: 100, premium: 0, xp: 5 },
  },
  {
    key: "cem_clientes",
    title: "Freguesia fiel",
    description: "Sirva 120 clientes.",
    tip: "Quem come satisfeito aumenta a reputação da lanchonete.",
    goal: { type: "serve_customers", count: 120 },
    reward: { coins: 200, premium: 1, xp: 10 },
  },
  // level 4: a second dish on the counters
  {
    key: "nivel_quatro",
    title: "Casa conhecida",
    description: "Chegue ao nível 4.",
    tip: "No nível 4 a loja libera mais um balcão: dois pratos à venda ao mesmo tempo.",
    goal: { type: "reach_level", level: 4 },
    reward: { coins: 150, premium: 0, xp: 0 },
  },
  {
    key: "segundo_balcao",
    title: "Dois pratos à venda",
    description: "Compre mais um balcão.",
    tip: "Cada balcão guarda um tipo de prato. Com dois, você serve o próximo antes de o primeiro acabar.",
    goal: { type: "buy_furniture", kind: "counter", count: 1 },
    reward: { coins: 150, premium: 1, xp: 10 },
  },
  {
    key: "cardapio_variado",
    title: "Cardápio variado",
    description: "Sirva 6 receitas diferentes.",
    tip: "Rápido, especial ou para render: o melhor prato depende de quando você volta.",
    goal: { type: "cook_variety", count: 6 },
    reward: { coins: 200, premium: 0, xp: 10 },
  },
  // level 5: a third stove, dishes for the night
  {
    key: "nivel_cinco",
    title: "Cheirinho bom",
    description: "Chegue ao nível 5.",
    tip: "A comida acaba antes de você voltar? No nível 5 a loja libera mais um fogão.",
    goal: { type: "reach_level", level: 5 },
    reward: { coins: 200, premium: 1, xp: 0 },
  },
  {
    key: "terceiro_fogao",
    title: "Mais fogo na cozinha",
    description: "Compre mais um fogão.",
    tip: "Com mais um fogão, um prato demorado cozinha enquanto os outros repõem o balcão.",
    goal: { type: "buy_furniture", kind: "stove", count: 1 },
    reward: { coins: 200, premium: 1, xp: 10 },
  },
  {
    key: "boa_noite",
    title: "Boa noite, lanchonete",
    description: "Prepare um caldo verde.",
    tip: "Antes de dormir, encha o balcão e deixe no fogão um prato para render: ele não estraga até de manhã.",
    goal: { type: "cook_recipe", recipeKey: "caldo_verde", count: 1 },
    reward: { coins: 200, premium: 1, xp: 10 },
  },
  // level 6: more room
  {
    key: "nivel_seis",
    title: "Ficou pequeno",
    description: "Chegue ao nível 6.",
    tip: "Salão cheio? No nível 6 dá para ampliar a lanchonete.",
    goal: { type: "reach_level", level: 6 },
    reward: { coins: 250, premium: 1, xp: 0 },
  },
  {
    key: "primeira_reforma",
    title: "Primeira reforma",
    description: "Amplie a lanchonete.",
    tip: "A sala cresce para a frente e os móveis ficam no lugar.",
    goal: { type: "expand_cafe", tier: 1 },
    reward: { coins: 300, premium: 2, xp: 15 },
  },
  {
    key: "equipe_completa",
    title: "Equipe afinada",
    description: "Contrate o terceiro garçom.",
    tip: "Dois garçons cuidam de 14 lugares, três cuidam de 21. Com mais um, novas cadeiras continuam trazendo clientes.",
    goal: { type: "hire_waiter", count: 2 },
    reward: { coins: 300, premium: 1, xp: 15 },
  },
  {
    key: "salao_cheio",
    title: "Salão cheio",
    description: "Complete 14 cadeiras compradas.",
    tip: "Com as 4 do começo, são 18 lugares. Três garçons cuidam de até 21: cadeira além disso não traz ninguém.",
    goal: { type: "buy_furniture", kind: "chair", count: 14 },
    reward: { coins: 300, premium: 1, xp: 15 },
  },
  {
    key: "cozinha_abastecida",
    title: "Cozinha abastecida",
    description: "Complete 4 fogões comprados.",
    tip: "Só entra uma vez por dia? Com 6 fogões cheios de pratos para render, a comida dura muito mais.",
    goal: { type: "buy_furniture", kind: "stove", count: 4 },
    reward: { coins: 400, premium: 1, xp: 15 },
  },
  // from here on, milestones
  {
    key: "quinhentos_clientes",
    title: "Ponto de encontro",
    description: "Sirva 500 clientes.",
    tip: "Seus clientes contam mesmo com o jogo fechado, desde que haja comida no balcão.",
    goal: { type: "serve_customers", count: 500 },
    reward: { coins: 500, premium: 2, xp: 30 },
  },
  {
    key: "cardapio_de_respeito",
    title: "Cardápio de respeito",
    description: "Sirva 14 receitas diferentes.",
    tip: "Experimente os pratos novos de cada nível: um deles combina com o seu ritmo.",
    goal: { type: "cook_variety", count: 14 },
    reward: { coins: 600, premium: 2, xp: 30 },
  },
  {
    key: "dois_mil_clientes",
    title: "Fama na cidade",
    description: "Sirva 2.000 clientes.",
    tip: "Uma porta bonita soma decoração sem ocupar espaço no salão.",
    goal: { type: "serve_customers", count: 2000 },
    reward: { coins: 1500, premium: 3, xp: 80 },
  },
  {
    key: "nivel_dez",
    title: "Referência no bairro",
    description: "Chegue ao nível 10.",
    tip: "A feijoada chega no nível 10: um prato só abastece a lanchonete por horas.",
    goal: { type: "reach_level", level: 10 },
    reward: { coins: 800, premium: 2, xp: 0 },
  },
  {
    key: "segunda_reforma",
    title: "Segunda reforma",
    description: "Amplie a lanchonete de novo.",
    tip: "Mais espaço dá para mais fogões e decoração. Mesas novas só valem com garçom para cuidar delas.",
    goal: { type: "expand_cafe", tier: 2 },
    reward: { coins: 1000, premium: 3, xp: 50 },
  },
  {
    key: "nivel_quinze",
    title: "Fila na porta",
    description: "Chegue ao nível 15.",
    tip: "Daqui em diante, cada nível traz um prato novo.",
    goal: { type: "reach_level", level: 15 },
    reward: { coins: 1500, premium: 3, xp: 0 },
  },
  {
    key: "chef_completo",
    title: "Livro de receitas",
    description: "Sirva 24 receitas diferentes.",
    tip: "Ainda há pratos para descobrir: o último chega no nível 30.",
    goal: { type: "cook_variety", count: 24 },
    reward: { coins: 2000, premium: 3, xp: 100 },
  },
  {
    key: "nivel_vinte",
    title: "Lenda da cidade",
    description: "Chegue ao nível 20.",
    tip: "No nível 20 a lanchonete já pode chegar ao tamanho máximo.",
    goal: { type: "reach_level", level: 20 },
    reward: { coins: 5000, premium: 5, xp: 0 },
  },
  {
    key: "nivel_trinta",
    title: "Festa na casa",
    description: "Chegue ao nível 30.",
    tip: "O bolo de festa chega no nível 30: é o prato que mais paga por porção.",
    goal: { type: "reach_level", level: 30 },
    reward: { coins: 8000, premium: 10, xp: 0 },
  },
];
