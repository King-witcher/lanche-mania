import { type DomainError, isDomainError } from "@/shared/kernel";

/**
 * Does several steps as one: `attempt` gets a function to run in the middle of its transaction. When a rule
 * refuses a step, the whole attempt is undone and starts over without it, so a step never
 * stays half done and one refusal does not spoil the others. `refusal` is the first of them.
 */
export async function skipRefused<Ctx, Step, Result>(
  steps: readonly Step[],
  doStep: (ctx: Ctx, step: Step) => Promise<void>,
  attempt: (work: (ctx: Ctx) => Promise<void>) => Promise<Result>,
): Promise<{ result: Result; refusal: DomainError | null }> {
  let left = steps;
  let refusal: DomainError | null = null;
  for (;;) {
    let refused: Step | null = null;
    try {
      const result = await attempt(async (ctx) => {
        for (const step of left) {
          refused = step;
          await doStep(ctx, step);
        }
        refused = null;
      });
      return { result, refusal };
    } catch (error) {
      if (refused === null || !isDomainError(error)) throw error;
      refusal ??= error;
      left = left.filter((step) => step !== refused);
    }
  }
}
