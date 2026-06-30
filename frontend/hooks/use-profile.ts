'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { profileApi, UserProfileUpdate } from '@/services/profile-api';

export const profileKeys = {
  all: ['profile'] as const,
  detail: () => ['profile', 'detail'] as const,
  stats: () => ['profile', 'stats'] as const,
  activity: () => ['profile', 'activity'] as const,
};

export function useProfile() {
  return useQuery({
    queryKey: profileKeys.detail(),
    queryFn: () => profileApi.get(),
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UserProfileUpdate) => profileApi.update(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: profileKeys.all });
    },
  });
}

export function useProfileStats() {
  return useQuery({
    queryKey: profileKeys.stats(),
    queryFn: () => profileApi.getStats(),
  });
}

export function useProfileActivity() {
  return useQuery({
    queryKey: profileKeys.activity(),
    queryFn: () => profileApi.getActivity(),
  });
}
