import type { RecipeStyle } from "@/modules/catalog";
import type { MenuFilter } from "./recipe-menu";

/** Name of the style on a card's badge; its color is in game-ui/recipe-board.css, by the same key. */
export const STYLE_BADGE: Record<RecipeStyle, string> = {
  quick: "Rápido",
  special: "Especial",
  batch: "Para render",
};

export const MENU_FILTERS: readonly { key: MenuFilter; label: string; hint: string }[] = [
  { key: "all", label: "Todos", hint: "Escolha o que vai para o fogão." },
  { key: "quick", label: "Rápidos", hint: "Ficam prontos logo: mantêm o balcão cheio enquanto você joga." },
  { key: "special", label: "Especiais", hint: "Dão mais moedas e XP por porção, mas acabam logo." },
  { key: "batch", label: "Para render", hint: "Muitas porções, com menos XP cada: seguram a casa enquanto você está fora." },
  { key: "missing", label: "Para variar", hint: "O que não está no balcão nem no fogão: cada prato diferente melhora a nota da casa." },
];
