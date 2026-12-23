import type { CharacterKey } from "@/modules/catalog";

/** What the rest of the game knows about a logged-in player. */
export type CurrentUser = {
  id: string;
  username: string;
  /** The player's own name. Their café has another one (`cafe` module). */
  displayName: string;
  /** Always a character that exists: chosen, or picked by the game. */
  avatarKey: CharacterKey;
};
