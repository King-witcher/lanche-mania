const OPENING_MS = 450;
const CLOSING_MS = 550;
/** Stays open a moment behind whoever passed. */
const LINGER_MS = 200;

/** The café's door: opens for whoever asks to pass, lets one person through at a time and closes after the last. */
export class Door {
  private readonly users = new Set<object>();
  private passing: object | null = null;
  private progress = 0;
  private idleMs = 0;

  /** Ask on every step until it says yes; from then on the doorway is theirs until `done`. */
  pass(who: object): boolean {
    this.users.add(who);
    if (this.progress < 1 || (this.passing && this.passing !== who)) return false;
    this.passing = who;
    return true;
  }

  /** Keeps it open for somebody who does not take turns (a visiting player): others still pass. */
  hold(who: object): void {
    this.users.add(who);
  }

  /** They are through, or gave up. Safe to call for anyone. */
  done(who: object): void {
    this.users.delete(who);
    if (this.passing === who) this.passing = null;
  }

  step(deltaMs: number): void {
    if (this.users.size > 0) {
      this.idleMs = 0;
      this.progress = Math.min(1, this.progress + deltaMs / OPENING_MS);
      return;
    }
    this.idleMs += deltaMs;
    if (this.idleMs > LINGER_MS) this.progress = Math.max(0, this.progress - deltaMs / CLOSING_MS);
  }

  /** 0 closed, 1 open; starts and stops gently. */
  get openness(): number {
    return this.progress * this.progress * (3 - 2 * this.progress);
  }
}
