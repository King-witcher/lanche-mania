export type ActionLine = {
  /** Something is running or waiting. */
  isBusy: () => boolean;
  /** Runs it when its turn comes. */
  add: <T>(task: () => Promise<T>) => Promise<T>;
};

/** Runs what the player does one at a time, in the order they did it: nothing overtakes, and nothing is left out for coming too soon. */
export function createActionLine(onBusyChange: (isBusy: boolean) => void): ActionLine {
  let last: Promise<unknown> = Promise.resolve();
  let size = 0;
  return {
    isBusy: () => size > 0,
    add(task) {
      size++;
      if (size === 1) onBusyChange(true);
      const done = last.then(task).finally(() => {
        size--;
        if (size === 0) onBusyChange(false);
      });
      // Whoever asked for it hears that it failed; the next one goes on.
      last = done.catch(() => undefined);
      return done;
    },
  };
}
