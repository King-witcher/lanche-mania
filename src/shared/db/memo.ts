/**
 * What a repository already read, by key, so one action never asks the
 * database for the same thing twice. It lives as long as the repository, and a
 * repository lives for one transaction: only memoize rows that the café lock
 * protects (a read-only transaction needs none, its rows never change), and
 * `forget` or `change` them in every method that writes them.
 */
export class Memo<T> {
  private readonly values = new Map<string, Promise<T>>();

  /** Callers asking at the same time share one query. */
  read(key: string, load: () => Promise<T>): Promise<T> {
    const known = this.values.get(key);
    if (known) return known;
    const loading = load();
    this.values.set(key, loading);
    loading.catch(() => this.values.delete(key));
    return loading;
  }

  set(key: string, value: T): void {
    this.values.set(key, Promise.resolve(value));
  }

  /** Repeats on the known value what was just written; does nothing when it was never read. */
  change(key: string, update: (value: T) => T): void {
    const known = this.values.get(key);
    if (known) this.values.set(key, known.then(update));
  }

  forget(key: string): void {
    this.values.delete(key);
  }

  clear(): void {
    this.values.clear();
  }
}
