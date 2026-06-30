'use client';

import { useQuery } from '@tanstack/react-query';

import { getHealth } from '@/services/api-client';

/** Example TanStack Query hook: poll the backend health endpoint. */
export function useHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: getHealth,
  });
}
