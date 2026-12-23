/** Runs once when the server starts, before the first request. */
export async function register(): Promise<void> {
  // Vercel has no server that stays on, so the bot does not play there.
  if (process.env.VERCEL) return;
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.BOT_PLAYER === "off") return;
  const { startBotPlayer } = await import("@/modules/play");
  startBotPlayer();
}
