import {
  findChallenge,
  findCustomer,
  findFurniture,
  findRecipe,
  findSurface,
  styleLine,
  type ChallengeGoal,
} from "@/modules/catalog";

/** Title and description of a drawn challenge, with the blanks of the catalog filled in. */
export function challengeText(key: string, goal: ChallengeGoal): { title: string; description: string } {
  const text = findChallenge(key);
  const blanks: Record<string, string | undefined> = {
    count: goal.count.toLocaleString("pt-BR"),
    times: goal.count === 1 ? "1 vez" : `${goal.count.toLocaleString("pt-BR")} vezes`,
    dishes: goal.type === "serve_with_choice" ? String(goal.dishes) : undefined,
    dish: "recipeKey" in goal ? midSentence(findRecipe(goal.recipeKey)?.name) : undefined,
    customer: goal.type === "sell_dish" && goal.customerKey ? findCustomer(goal.customerKey)?.name : undefined,
    line: goal.type === "line_pieces" ? styleLine(goal.line).name : undefined,
    item: goal.type === "buy_item" ? (findFurniture(goal.itemKey) ?? findSurface(goal.itemKey))?.name : undefined,
  };
  const fill = (template: string) => template.replace(/\{(\w+)\}/g, (blank, name: string) => blanks[name] ?? blank);
  return { title: fill(text?.title ?? "Desafio"), description: fill(text?.description ?? "") };
}

/** "Café coado" → "café coado". */
function midSentence(name: string | undefined): string | undefined {
  return name && name[0].toLowerCase() + name.slice(1);
}
