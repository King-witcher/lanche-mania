import type { IdentityDeps } from "./ports";

export type LogoutInput = { token: string };

export async function logout(
  { sessions, tokens }: Pick<IdentityDeps, "sessions" | "tokens">,
  input: LogoutInput,
): Promise<void> {
  await sessions.delete(tokens.hash(input.token));
}
