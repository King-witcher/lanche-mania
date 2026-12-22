/** Runs once when the server starts, before the first request. */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.BOT_PLAYER === "off") return;
  const { startBotPlayer } = await import("@/modules/play");
  startBotPlayer();
}
