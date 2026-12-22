import { MAX_MISSED_PER_SYNC } from "../../state/sync-summary";

/**
 * Customers who found no food and still have to walk in. The server reports
 * them after the fact: once there is food on a counter, a complaint would
 * contradict what the player sees, so the late ones are dropped. So are those
 * who would walk into a café that has just closed.
 */
export class MissedQueue {
  private pending = 0;

  /** Starts from the running total an earlier scene already acted out. */
  constructor(private total: number) {}

  /** `total` keeps counting since the screen opened: only its growth walks in. */
  update(total: number, tooLate: boolean): void {
    const growth = Math.max(0, total - this.total);
    this.total = total;
    this.pending = tooLate ? 0 : Math.min(MAX_MISSED_PER_SYNC, this.pending + growth);
  }

  /** True when someone should walk in now; they leave the queue. */
  take(): boolean {
    if (this.pending === 0) return false;
    this.pending -= 1;
    return true;
  }
}
