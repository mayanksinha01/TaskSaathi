/** Types for the Executive AI Assistant — mirror the backend camelCase JSON. */

export type AssistantRole = 'user' | 'assistant' | 'system';

export type ActionType =
  | 'prioritize_today'
  | 'study_schedule'
  | 'break_down_task'
  | 'reschedule_overdue'
  | 'weekly_planning'
  | 'productivity_insights'
  | 'goal_recommendations';

export interface ActionItem {
  label: string;
  detail?: string | null;
  meta?: string | null;
}

export interface ActionCard {
  type: ActionType;
  title: string;
  description: string;
  items: ActionItem[];
  cta?: string | null;
}

export interface SuggestionCard {
  id: string;
  type: string;
  title: string;
  message: string;
  actionType?: ActionType | null;
}

export interface MessageContextMetadata {
  actions?: ActionCard[];
  followups?: string[];
}

export interface AssistantMessage {
  id: string;
  conversationId: string;
  role: AssistantRole;
  content: string;
  contextMetadata?: MessageContextMetadata | null;
  createdAt: string;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: AssistantMessage[];
}

export interface HistoryResponse {
  conversations: Conversation[];
}

export interface AssistantReply {
  conversationId: string;
  message: AssistantMessage;
  actions: ActionCard[];
  followups: string[];
}

export interface SuggestionsResponse {
  suggestions: SuggestionCard[];
}

export interface ActionResponse {
  action: ActionCard;
}

/** NDJSON stream events emitted by POST /api/assistant/chat. */
export type ChatStreamEvent =
  | { type: 'chunk'; delta: string }
  | { type: 'final'; reply: AssistantReply };

/** A message as rendered in the live thread (UI-side). */
export interface ThreadMessage {
  id: string;
  role: AssistantRole;
  content: string;
  actions?: ActionCard[];
  followups?: string[];
  pending?: boolean;
}
