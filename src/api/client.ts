import { deserialize, serialize } from 'superjson';

import { API_BASE_URL } from './config';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const TIMEOUT_MS = 15000;

type TrpcEnvelope = {
  result?: { data?: unknown };
  error?: { json?: { message?: string; data?: { code?: string; httpStatus?: number } } };
};

function decode(payload: unknown): unknown {
  if (payload && typeof payload === 'object' && 'json' in (payload as Record<string, unknown>)) {
    return deserialize(payload as Parameters<typeof deserialize>[0]);
  }
  return payload;
}

async function request(url: string, init?: RequestInit): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      ...init,
      headers: { Accept: 'application/json', ...(init?.headers ?? {}) },
      signal: controller.signal,
    });
    const text = await res.text();
    let body: TrpcEnvelope;
    try {
      body = JSON.parse(text) as TrpcEnvelope;
    } catch {
      throw new ApiError(`Réponse inattendue du serveur (${res.status})`, res.status);
    }
    if (!res.ok || body.error) {
      const err = body.error?.json;
      throw new ApiError(err?.message || `Erreur serveur (${res.status})`, res.status, err?.data?.code);
    }
    return decode(body.result?.data);
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if ((e as Error).name === 'AbortError') throw new ApiError('Le serveur met trop de temps à répondre.');
    throw new ApiError('Connexion impossible. Vérifiez votre accès à Internet.');
  } finally {
    clearTimeout(timer);
  }
}

/** Calls a public tRPC query (GET /api/trpc/<path>?input=<superjson>). */
export function trpcQuery<T>(path: string, input?: unknown): Promise<T> {
  let url = `${API_BASE_URL}/api/trpc/${path}`;
  if (input !== undefined) {
    url += `?input=${encodeURIComponent(JSON.stringify(serialize(input)))}`;
  }
  return request(url) as Promise<T>;
}

/** Calls a public tRPC mutation (POST /api/trpc/<path>). */
export function trpcMutation<T>(path: string, input: unknown): Promise<T> {
  return request(`${API_BASE_URL}/api/trpc/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(serialize(input)),
  }) as Promise<T>;
}
