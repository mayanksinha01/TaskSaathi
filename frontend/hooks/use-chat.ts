import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { chatApi, commentsApi, activityApi } from '@/services/workspace-api';

// ---- Chat Keys ----
export const chatKeys = {
  channels: (workspaceId: string) => ['chat', 'channels', workspaceId] as const,
  messages: (channelId: string) => ['chat', 'messages', channelId] as const,
};

// ---- Channels ----

export function useChannels(workspaceId: string) {
  return useQuery({
    queryKey: chatKeys.channels(workspaceId),
    queryFn: () => chatApi.listChannels(workspaceId),
    enabled: !!workspaceId,
    staleTime: 30_000,
  });
}

export function useCreateChannel(workspaceId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; description?: string; isDm?: boolean; creatorName?: string }) =>
      chatApi.createChannel(workspaceId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: chatKeys.channels(workspaceId) });
    },
  });
}

// ---- Messages ----

export function useMessages(channelId: string) {
  return useQuery({
    queryKey: chatKeys.messages(channelId),
    queryFn: () => chatApi.getMessages(channelId),
    enabled: !!channelId,
    refetchInterval: 5_000, // Poll until WebSocket real-time is wired
  });
}

export function usePostMessage(channelId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { content: string; authorName?: string; workspaceId?: string }) =>
      chatApi.postMessage(channelId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: chatKeys.messages(channelId) });
    },
  });
}

export function useReactToMessage() {
  return useMutation({
    mutationFn: ({ messageId, emoji, userName }: { messageId: string; emoji: string; userName: string }) =>
      chatApi.react(messageId, emoji, userName),
  });
}

// ---- Comments ----
export const commentKeys = {
  list: (taskId: string) => ['comments', taskId] as const,
};

export function useTaskComments(taskId: string) {
  return useQuery({
    queryKey: commentKeys.list(taskId),
    queryFn: () => commentsApi.list(taskId),
    enabled: !!taskId,
  });
}

export function useAddComment(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ content, authorName, workspaceId }: { content: string; authorName?: string; workspaceId?: string }) =>
      commentsApi.add(taskId, content, authorName ?? 'User', workspaceId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: commentKeys.list(taskId) });
    },
  });
}

export function useDeleteComment(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => commentsApi.delete(commentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: commentKeys.list(taskId) });
    },
  });
}

// ---- Activity ----
export const activityKeys = {
  feed: (workspaceId?: string, entityType?: string) => ['activity', workspaceId, entityType] as const,
};

export function useActivityFeed(workspaceId?: string, entityType?: string) {
  return useQuery({
    queryKey: activityKeys.feed(workspaceId, entityType),
    queryFn: () => activityApi.getFeed(workspaceId, entityType),
    staleTime: 15_000,
  });
}
