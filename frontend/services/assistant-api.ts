import { apiClient, ApiError } from '@/services/api-client';
import { env } from '@/lib/env';
import type {
  ActionResponse,
  ActionType,
  ChatStreamEvent,
  HistoryResponse,
  SuggestionsResponse,
} from '@/types/assistant';

const BASE = '/api/assistant';

export interface ChatStreamHandlers {
  onChunk: (delta: string) => void;
  onFinal: (event: Extract<ChatStreamEvent, { type: 'final' }>) => void;
  signal?: AbortSignal;
}

/**
 * Stream a chat reply. Reads the NDJSON response body, dispatching each
 * `chunk` delta and the terminal `final` event. Designed so the mock stream
 * can be swapped for real LLM streaming without changing callers.
 */
export async function streamChat(
  body: { message: string; conversationId?: string | null },
  handlers: ChatStreamHandlers,
): Promise<void> {
  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: handlers.signal,
  });

  if (!response.ok || !response.body) {
    throw new ApiError(response.status, `Chat request failed (${response.status})`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  const handleLine = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const event = JSON.parse(trimmed) as ChatStreamEvent;
    if (event.type === 'chunk') handlers.onChunk(event.delta);
    else if (event.type === 'final') handlers.onFinal(event);
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let newline: number;
    while ((newline = buffer.indexOf('\n')) >= 0) {
      handleLine(buffer.slice(0, newline));
      buffer = buffer.slice(newline + 1);
    }
  }
  if (buffer.trim()) handleLine(buffer);
}

export const assistantApi = {
  getHistory: () => apiClient.get<HistoryResponse>(`${BASE}/history`),
  clearHistory: (conversationId?: string) =>
    apiClient.delete<void>(
      `${BASE}/history${conversationId ? `?conversationId=${conversationId}` : ''}`,
    ),
  getSuggestions: () => apiClient.post<SuggestionsResponse>(`${BASE}/suggestions`),
  runAction: (actionType: ActionType, prompt?: string) =>
    apiClient.post<ActionResponse>(`${BASE}/actions`, { actionType, prompt }),
};
