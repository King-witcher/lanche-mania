import { messages as cafeMessages } from "@/modules/cafe/client";
import { messages as diningMessages } from "@/modules/dining/client";
import { messages as economyMessages } from "@/modules/economy/client";
import { identityMessages } from "@/modules/identity/client";
import { messages as kitchenMessages } from "@/modules/kitchen/client";
import { messages as progressionMessages } from "@/modules/progression/client";
import { messages as socialMessages } from "@/modules/social/client";

/** Codes raised by `play` itself (the edge and the orchestration). */
export const PlayError = {
  invalidInput: "play.invalid_input",
  unexpected: "play.unexpected",
} as const;

const playMessages: Record<string, string> = {
  [PlayError.invalidInput]: "Pedido inválido. Recarregue a página e tente de novo.",
  [PlayError.unexpected]: "Algo deu errado. Tente de novo.",
};

const allMessages: Record<string, string> = {
  ...identityMessages,
  ...cafeMessages,
  ...kitchenMessages,
  ...diningMessages,
  ...economyMessages,
  ...progressionMessages,
  ...socialMessages,
  ...playMessages,
};

/** pt-BR text for a DomainError code; unknown codes get a generic text. */
export function messageFor(code: string): string {
  const text = allMessages[code];
  if (!text) console.warn(`[play] missing pt-BR message for error code "${code}"`);
  return text ?? playMessages[PlayError.unexpected];
}
