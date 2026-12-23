import { CUSTOMERS, findCustomer, type CharacterKey } from "@/modules/catalog";
import { ensure } from "@/shared/kernel";

/** The saved avatar, or always the same character for who never chose one (or chose one that left the cast). */
export function avatarOf(saved: string | null, userId: string): CharacterKey {
  if (saved && findCustomer(saved)) return saved;
  let sum = 0;
  for (const char of userId) sum += char.charCodeAt(0);
  return CUSTOMERS[sum % CUSTOMERS.length].key;
}

/** Any customer of the cast. Waiters work for somebody: they are nobody's avatar. */
export function ensureAvatar(key: string): CharacterKey {
  ensure(findCustomer(key), "identity.unknown_avatar", { key });
  return key;
}
