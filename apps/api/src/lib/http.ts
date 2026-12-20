/** Why a provider call failed: auth errors are not retried, transient ones are. */
export type ProviderErrorKind = 'auth' | 'transient' | 'client';

export class ProviderError extends Error {
  constructor(
    readonly provider: string,
    readonly kind: ProviderErrorKind,
    readonly status: number | null,
    message: string,
  ) {
    super(message);
    this.name = 'ProviderError';
  }
}

/** Every provider operation (all retries and pages) must finish within this. */
export const PROVIDER_DEADLINE_MS = 8_000;

export const deadlineFromNow = (ms = PROVIDER_DEADLINE_MS) => Date.now() + ms;

type FetchJsonOptions = {
  provider: string;
  headers?: Record<string, string>;
  /** Epoch ms by which the call, retries included, must be done. Default: now + 8 s. */
  deadline?: number;
  attempts?: number;
  baseDelayMs?: number;
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function kindOf(status: number): ProviderErrorKind {
  if (status === 401 || status === 403) return 'auth';
  if (status === 429 || status >= 500) return 'transient';
  return 'client';
}

/**
 * GET JSON within one overall deadline; retries transient failures (network, 429, 5xx) with
 * backoff while time remains. Error messages carry the path only, never the query or headers.
 */
export async function fetchJson(url: URL, opts: FetchJsonOptions): Promise<unknown> {
  const { provider, headers = {}, attempts = 3, baseDelayMs = 300 } = opts;
  const deadline = opts.deadline ?? deadlineFromNow();
  const timeout = () =>
    new ProviderError(
      provider,
      'transient',
      null,
      `${provider} ${url.pathname}: deadline exceeded`,
    );
  let lastError: ProviderError | null = null;
  for (let attempt = 0; attempt < attempts; attempt++) {
    if (attempt > 0) {
      const delay = baseDelayMs * 2 ** (attempt - 1) * (0.5 + Math.random());
      if (Date.now() + delay >= deadline) break;
      await sleep(delay);
    }
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;
    let res: Response;
    try {
      res = await fetch(url, { headers, signal: AbortSignal.timeout(remaining) });
    } catch (e) {
      lastError =
        (e as Error).name === 'TimeoutError'
          ? timeout()
          : new ProviderError(
              provider,
              'transient',
              null,
              `${provider} ${url.pathname}: ${(e as Error).name}`,
            );
      continue;
    }
    if (res.ok) return res.json();
    const kind = kindOf(res.status);
    await res.body?.cancel();
    lastError = new ProviderError(
      provider,
      kind,
      res.status,
      `${provider} ${url.pathname}: HTTP ${res.status}`,
    );
    if (kind !== 'transient') break;
  }
  throw lastError ?? timeout();
}
