import { describe, expect, it } from "vitest";
import { DomainError } from "@/shared/kernel";
import { skipRefused } from "./skip-refused";

/** A list that only keeps what an attempt did when it reaches the end, like a transaction. */
function journal() {
  const saved: string[] = [];
  let attempts = 0;
  const attempt = async (work: (done: string[]) => Promise<void>) => {
    attempts++;
    const done: string[] = [];
    await work(done);
    saved.push(...done);
    return "snapshot";
  };
  return { saved, attempt, count: () => attempts };
}

const refusing = (bad: readonly string[]) => async (done: string[], step: string) => {
  // Half of the step is done when the rule stops it.
  done.push(step);
  if (bad.includes(step)) throw new DomainError(`kitchen.${step}`);
};

describe("skipRefused", () => {
  it("does everything at once when nothing is refused", async () => {
    const { saved, attempt, count } = journal();
    expect(await skipRefused(["a", "b"], refusing([]), attempt)).toEqual({ result: "snapshot", refusal: null });
    expect(saved).toEqual(["a", "b"]);
    expect(count()).toBe(1);
  });

  it("leaves out only the refused steps, with nothing of them left behind, and tells the first refusal", async () => {
    const { saved, attempt } = journal();
    const { refusal } = await skipRefused(["a", "b", "c", "d"], refusing(["b", "d"]), attempt);
    expect(saved).toEqual(["a", "c"]);
    expect(refusal?.code).toBe("kitchen.b");
  });

  it("does not swallow what is not a rule, nor what fails outside the steps", async () => {
    const { attempt } = journal();
    const broken = async () => {
      throw new Error("down");
    };
    await expect(skipRefused(["a"], broken, attempt)).rejects.toThrow("down");
    const failsLater = async (work: (done: string[]) => Promise<void>) => {
      await work([]);
      throw new DomainError("economy.x");
    };
    await expect(skipRefused(["a"], refusing([]), failsLater)).rejects.toThrow("economy.x");
  });
});
