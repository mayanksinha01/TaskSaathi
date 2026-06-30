import { env } from '@/lib/env';

/**
 * Thin typed fetch wrapper around the backend API.
 * Feature-specific services (auth, tasks, ...) build on top of this in later
 * phases. Phase 1 only exposes a health check.
 */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });

  if (!response.ok) {
    let detail = `Request to ${path} failed (${response.status})`;
    try {
      const body = await response.json();
      if (body?.error?.detail) detail = String(body.error.detail);
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(response.status, detail);
  }

  // 204 No Content (and other empty bodies) have nothing to parse.
  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return undefined as T;
  }
  return (await response.json()) as T;
}

const withBody = (body?: unknown) => (body !== undefined ? JSON.stringify(body) : undefined);

export const apiClient = {
  get: <T>(path: string, init?: RequestInit) => request<T>(path, { method: 'GET', ...init }),
  post: <T>(path: string, body?: unknown, init?: RequestInit) =>
    request<T>(path, { method: 'POST', body: withBody(body), ...init }),
  put: <T>(path: string, body?: unknown, init?: RequestInit) =>
    request<T>(path, { method: 'PUT', body: withBody(body), ...init }),
  patch: <T>(path: string, body?: unknown, init?: RequestInit) =>
    request<T>(path, { method: 'PATCH', body: withBody(body), ...init }),
  delete: <T>(path: string, init?: RequestInit) => request<T>(path, { method: 'DELETE', ...init }),
};

export interface HealthResponse {
  status: string;
  service: string;
}

/** Phase 1: query the backend health endpoint. */
export const getHealth = () => apiClient.get<HealthResponse>('/health');
