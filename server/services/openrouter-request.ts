import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';

/**
 * OpenRouter provider routing: try these providers first, but allow other
 * providers if they are unavailable. Override with OPENROUTER_PROVIDER_ORDER
 * (comma-separated provider slugs).
 */
export const DEFAULT_PROVIDER_ORDER = ['z-ai'];

export function getProviderOrder(env: NodeJS.ProcessEnv = process.env): string[] {
  const raw = env.OPENROUTER_PROVIDER_ORDER;
  if (raw) {
    const parsed = raw.split(',').map((s) => s.trim()).filter(Boolean);
    if (parsed.length > 0) return parsed;
  }
  return DEFAULT_PROVIDER_ORDER;
}

/** Adds the provider preferences to a chat-completion request body. */
export function withProviderPrefs<T extends Record<string, any>>(body: T): T & { provider: { order: string[]; allow_fallbacks: boolean } } {
  return { ...body, provider: { order: getProviderOrder(), allow_fallbacks: true } };
}

export type GenerationErrorClass =
  | 'timeout'
  | 'http_5xx'
  | 'http_429'
  | 'json'
  | 'structure'
  | 'other';

/** Sorts an error into the classes used in the generation log line. */
export function classifyGenerationError(error: any): GenerationErrorClass {
  if (!error) return 'other';
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT' || /timeout/i.test(String(error.message || ''))) {
    return 'timeout';
  }
  const status = error.response?.status;
  if (status === 429) return 'http_429';
  if (typeof status === 'number' && status >= 500 && status <= 599) return 'http_5xx';
  const message = String(error.message || '');
  if (/JSON/i.test(message)) return 'json';
  if (/structure|missing title|missing sections|no content/i.test(message)) return 'structure';
  return 'other';
}

/** Retry only for timeouts, HTTP 429 and 5xx, and only while attempts remain. */
export function shouldRetryRequest(error: any, attempt: number, maxAttempts: number): boolean {
  if (attempt >= maxAttempts) return false;
  const cls = classifyGenerationError(error);
  return cls === 'timeout' || cls === 'http_429' || cls === 'http_5xx';
}

export const GENERATION_TIMEOUT_MS = 120_000;
export const GENERATION_MAX_ATTEMPTS = 2;
export const RETRY_BACKOFF_MS = 2_000;

/** POSTs a chat completion with the provider preferences added. */
export function postChat(url: string, body: Record<string, any>, config?: AxiosRequestConfig): Promise<AxiosResponse> {
  return axios.post(url, withProviderPrefs(body), config);
}

/**
 * The main lesson request: up to two attempts (one retry on timeout, 429 or
 * 5xx) with a short backoff. Worst case is about 2 x 120 s plus the backoff.
 */
export async function postChatWithRetry(
  url: string,
  body: Record<string, any>,
  config: AxiosRequestConfig,
  sleep: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms)),
): Promise<{ response: AxiosResponse; attempts: number }> {
  let attempt = 0;
  for (;;) {
    attempt++;
    try {
      const response = await postChat(url, body, { ...config, timeout: GENERATION_TIMEOUT_MS });
      return { response, attempts: attempt };
    } catch (error: any) {
      if (!shouldRetryRequest(error, attempt, GENERATION_MAX_ATTEMPTS)) {
        error.attempts = attempt;
        throw error;
      }
      console.warn(`[generation] retrying after ${classifyGenerationError(error)} (attempt ${attempt})`);
      await sleep(RETRY_BACKOFF_MS);
    }
  }
}

export function logGenerationOk(model: string, provider: string | undefined, ms: number, attempts: number): void {
  console.log(`[generation] ok model=${model} provider=${provider || 'unknown'} ms=${ms} attempts=${attempts}`);
}

export function logGenerationFail(model: string, provider: string | undefined, ms: number, attempts: number, error: any): void {
  console.log(`[generation] fail model=${model} provider=${provider || 'unknown'} ms=${ms} attempts=${attempts} error_class=${classifyGenerationError(error)}`);
}
