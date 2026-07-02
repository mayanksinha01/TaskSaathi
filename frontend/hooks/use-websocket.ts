'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { env } from '@/lib/env';

export type WsStatus = 'connecting' | 'open' | 'closed' | 'error';

export interface WsEvent<T = unknown> {
  type: string;
  data: T;
}

interface UseWebSocketOptions {
  workspaceId: string;
  onEvent?: (event: WsEvent) => void;
  enabled?: boolean;
}

export function useWebSocket({ workspaceId, onEvent, enabled = true }: UseWebSocketOptions) {
  const [status, setStatus] = useState<WsStatus>('closed');
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  const getWsUrl = useCallback(() => {
    // Convert http(s):// to ws(s)://
    const apiUrl = env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';
    const wsBase = apiUrl.replace(/^http/, 'ws');
    return `${wsBase}/ws/${workspaceId}`;
  }, [workspaceId]);

  const connect = useCallback(() => {
    if (!mountedRef.current || !enabled || !workspaceId) return;

    try {
      const url = getWsUrl();
      const ws = new WebSocket(url);
      wsRef.current = ws;
      setStatus('connecting');

      ws.onopen = () => {
        if (!mountedRef.current) return;
        setStatus('open');
      };

      ws.onmessage = (event) => {
        if (!mountedRef.current) return;
        try {
          const parsed = JSON.parse(event.data) as WsEvent;
          onEvent?.(parsed);
        } catch {
          // ignore non-JSON frames
        }
      };

      ws.onerror = () => {
        if (!mountedRef.current) return;
        setStatus('error');
      };

      ws.onclose = () => {
        if (!mountedRef.current) return;
        setStatus('closed');
        wsRef.current = null;
        // Auto-reconnect after 3s
        reconnectTimer.current = setTimeout(() => {
          if (mountedRef.current) connect();
        }, 3000);
      };
    } catch {
      setStatus('error');
    }
  }, [getWsUrl, onEvent, enabled, workspaceId]);

  const send = useCallback((type: string, data?: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, ...(data as Record<string, unknown>) }));
    }
  }, []);

  const disconnect = useCallback(() => {
    if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
    wsRef.current?.close();
    wsRef.current = null;
    setStatus('closed');
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    if (enabled && workspaceId) connect();
    return () => {
      mountedRef.current = false;
      disconnect();
    };
  }, [workspaceId, enabled]); // eslint-disable-line react-hooks/exhaustive-deps

  return { status, send, disconnect };
}
