import { failure, type Failure } from "./failure";

export type Answer<S> = { ok: true; snapshot: S } | (Failure & { snapshot?: S });

/**
 * What an action sends back: the snapshot `work` returns or, when a rule is broken, the error in
 * pt-BR plus a `fresh` snapshot, so the screen can resync with the truth. `where` only goes to the log.
 */
export async function answer<S>(where: string, work: () => Promise<S>, fresh?: () => Promise<S | undefined>): Promise<Answer<S>> {
  try {
    return { ok: true, snapshot: await work() };
  } catch (error) {
    return { ...failure(error, where), snapshot: await fresh?.() };
  }
}
