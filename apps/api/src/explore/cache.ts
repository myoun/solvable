const MAX_ENTRIES = 200;

interface Entry {
  expiresAt: number;
  value: Promise<unknown>;
}

export class TtlCache {
  readonly #entries = new Map<string, Entry>();

  get<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
    const hit = this.#entries.get(key);
    if (hit && hit.expiresAt > Date.now()) return hit.value as Promise<T>;

    const value = load();
    this.#entries.set(key, { expiresAt: Date.now() + ttlMs, value });
    value.catch(() => this.#entries.delete(key));

    if (this.#entries.size > MAX_ENTRIES) {
      this.#entries.delete(this.#entries.keys().next().value!);
    }
    return value;
  }
}
