import { apiClient } from '@/services/api-client';

// ---- Types ----

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  avatarUrl: string | null;
  ownerId: string | null;
  createdAt: string;
}

export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  userId: string | null;
  displayName: string;
  email: string | null;
  role: 'owner' | 'admin' | 'member' | 'guest';
  joinedAt: string;
}

export interface WorkspaceInvitation {
  id: string;
  workspaceId: string;
  invitedEmail: string;
  role: string;
  token: string;
  accepted: boolean;
  expiresAt: string | null;
  createdAt: string;
}

export interface TaskComment {
  id: string;
  taskId: string;
  authorName: string;
  content: string;
  mentions: string[] | null;
  createdAt: string;
  updatedAt: string;
}

export interface ChatChannel {
  id: string;
  workspaceId: string;
  name: string;
  description: string | null;
  isDm: boolean;
  isDefault: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  channelId: string;
  authorName: string;
  content: string;
  mentions: string[] | null;
  reactions: Record<string, string[]> | null;
  fileUrl: string | null;
  taskRefId: string | null;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string | null;
  entityTitle: string | null;
  extraData: Record<string, unknown> | null;
  createdAt: string;
}

export interface PresenceStatus {
  userId: string | null;
  displayName: string;
  status: 'online' | 'away' | 'offline';
  currentPage: string | null;
  lastSeen: string;
}

// ---- Workspace API ----

const BASE = '/api/workspaces';

export const workspaceApi = {
  // Workspace CRUD
  create: (data: { name: string; description?: string; avatarUrl?: string; ownerName?: string }) =>
    apiClient.post<Workspace>(BASE, data),

  list: () => apiClient.get<Workspace[]>(BASE),

  get: (id: string) => apiClient.get<Workspace>(`${BASE}/${id}`),

  update: (id: string, data: { name?: string; description?: string; avatarUrl?: string }) =>
    apiClient.patch<Workspace>(`${BASE}/${id}`, data),

  delete: (id: string) => apiClient.delete<void>(`${BASE}/${id}`),

  // Members
  listMembers: (workspaceId: string) =>
    apiClient.get<WorkspaceMember[]>(`${BASE}/${workspaceId}/members`),

  invite: (workspaceId: string, email: string, role: string, invitedByName?: string) =>
    apiClient.post<WorkspaceInvitation>(`${BASE}/${workspaceId}/invite`, {
      email,
      role,
      invitedByName: invitedByName ?? 'Admin',
    }),

  acceptInvite: (token: string, displayName: string) =>
    apiClient.post<WorkspaceMember>(`${BASE}/invitations/${token}/accept`, { displayName }),

  updateMemberRole: (workspaceId: string, userId: string, role: string) =>
    apiClient.patch<WorkspaceMember>(`${BASE}/${workspaceId}/members/${userId}`, { role }),

  removeMember: (workspaceId: string, userId: string) =>
    apiClient.delete<void>(`${BASE}/${workspaceId}/members/${userId}`),
};

// ---- Chat API ----

const CHAT_BASE = '/api/chat';

export const chatApi = {
  listChannels: (workspaceId: string) =>
    apiClient.get<ChatChannel[]>(`${CHAT_BASE}/channels?workspaceId=${workspaceId}`),

  createChannel: (workspaceId: string, data: { name: string; description?: string; isDm?: boolean; creatorName?: string }) =>
    apiClient.post<ChatChannel>(`${CHAT_BASE}/channels?workspaceId=${workspaceId}`, data),

  getMessages: (channelId: string, limit = 50) =>
    apiClient.get<ChatMessage[]>(`${CHAT_BASE}/channels/${channelId}/messages?limit=${limit}`),

  postMessage: (channelId: string, data: { content: string; authorName?: string; workspaceId?: string; fileUrl?: string }) =>
    apiClient.post<ChatMessage>(`${CHAT_BASE}/channels/${channelId}/messages`, data),

  react: (messageId: string, emoji: string, userName: string) =>
    apiClient.post<ChatMessage>(`${CHAT_BASE}/messages/${messageId}/react`, { emoji, userName }),

  deleteMessage: (messageId: string) =>
    apiClient.delete<void>(`${CHAT_BASE}/messages/${messageId}`),
};

// ---- Comments API ----

const COMMENTS_BASE = '/api/comments';

export const commentsApi = {
  list: (taskId: string) => apiClient.get<TaskComment[]>(`${COMMENTS_BASE}/${taskId}`),

  add: (taskId: string, content: string, authorName = 'User', workspaceId?: string) =>
    apiClient.post<TaskComment>(`${COMMENTS_BASE}/${taskId}`, { content, authorName, workspaceId }),

  delete: (commentId: string) => apiClient.delete<void>(`${COMMENTS_BASE}/${commentId}`),
};

// ---- Activity API ----

export const activityApi = {
  getFeed: (workspaceId?: string, entityType?: string, limit = 50, offset = 0) => {
    const params = new URLSearchParams();
    if (workspaceId) params.set('workspaceId', workspaceId);
    if (entityType) params.set('entityType', entityType);
    params.set('limit', String(limit));
    params.set('offset', String(offset));
    return apiClient.get<ActivityLog[]>(`/api/activity?${params.toString()}`);
  },
};

// ---- Presence API ----

export const presenceApi = {
  get: (workspaceId: string) =>
    apiClient.get<PresenceStatus[]>(`/api/presence?workspaceId=${workspaceId}`),

  update: (data: { workspaceId: string; status: string; displayName: string; currentPage?: string }) =>
    apiClient.patch<PresenceStatus>('/api/presence', data),
};
