type Entry = { hits: number[]; failures: number; lockedUntil: number };

export type AttemptLimits = {
  /** Attempts allowed per key in `windowMs`. */
  maxAttempts: number;
  windowMs: number;
  /** Consecutive failures (e.g. 404s) that lock a key for `lockoutMs`. */
  maxFailures: number;
  lockoutMs: number;
};

export const LINK_LIMITS: AttemptLimits = {
  maxAttempts: 10,
  windowMs: 10 * 60_000,
  maxFailures: 5,
  lockoutMs: 60_000,
};

/** In-memory attempt counter per key (IP or device), with a lockout after repeated failures. */
export class AttemptLimiter {
  private readonly entries = new Map<string, Entry>();

  constructor(
    private readonly limits: AttemptLimits = LINK_LIMITS,
    private readonly now: () => number = Date.now,
  ) {}

  /** Records an attempt for every key; false if any key is over its limit or locked. */
  tryAttempt(keys: string[]): boolean {
    const now = this.now();
    const entries = keys.map((k) => this.entry(k, now));
    const blocked = entries.some(
      (e) => e.lockedUntil > now || e.hits.length >= this.limits.maxAttempts,
    );
    if (blocked) return false;
    for (const e of entries) e.hits.push(now);
    return true;
  }

  recordFailure(keys: string[]): void {
    const now = this.now();
    for (const k of keys) {
      const e = this.entry(k, now);
      e.failures += 1;
      if (e.failures >= this.limits.maxFailures) {
        e.lockedUntil = now + this.limits.lockoutMs;
        e.failures = 0;
      }
    }
  }

  recordSuccess(keys: string[]): void {
    for (const k of keys) {
      const e = this.entries.get(k);
      if (e) e.failures = 0;
    }
  }

  private entry(key: string, now: number): Entry {
    let e = this.entries.get(key);
    if (!e) {
      e = { hits: [], failures: 0, lockedUntil: 0 };
      this.entries.set(key, e);
    }
    e.hits = e.hits.filter((t) => t > now - this.limits.windowMs);
    if (this.entries.size > 10_000) this.prune(now);
    return e;
  }

  private prune(now: number): void {
    for (const [k, e] of this.entries) {
      if (e.lockedUntil <= now && e.hits.every((t) => t <= now - this.limits.windowMs)) {
        this.entries.delete(k);
      }
    }
  }
}
