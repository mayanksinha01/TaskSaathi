/**
 * Shared domain types for the Prodigy AI Home (Phase 2).
 * These describe the shape of the mock data; no backend exists yet.
 */

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type TaskStatus = 'todo' | 'in_progress' | 'done';

export type EnergyLevel = 'low' | 'medium' | 'high';

export interface Subtask {
  id: string;
  taskId: string;
  title: string;
  isCompleted: boolean;
  position: number;
}

/** Task — mirrors the backend `TaskRead` schema (camelCase JSON). */
export interface Task {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: Priority;
  category: string;
  tags: string[];
  /** ISO datetime string for the deadline, if any. */
  dueDate?: string | null;
  /** Estimated effort in minutes. */
  estimatedDuration: number;
  /** 0-100. */
  progress: number;
  aiPriorityScore: number;
  riskScore: number;
  momentumScore?: number;
  estimatedCompletionProbability?: number;
  workloadScore?: number;
  recommendationReason?: string | null;
  lastPriorityCalculation?: string | null;
  predictedCompletionTime?: string | null;
  suggestedStartTime?: string | null;
  energyRequirement: EnergyLevel;
  focusLevel: EnergyLevel;
  aiGenerated: boolean;
  subtasks: Subtask[];
  createdAt: string;
  updatedAt: string;
}

export interface TaskListResponse {
  items: Task[];
  total: number;
  page: number;
  pageSize: number;
}

export interface TaskStats {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
  overdue: number;
  completionRate: number;
}

export type CalendarEventKind = 'deadline' | 'meeting' | 'study' | 'task' | 'personal';

export interface CalendarEvent {
  id: string;
  title: string;
  kind: CalendarEventKind;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  /** 24h start hour, e.g. "09:00". */
  start: string;
  end?: string;
  taskId?: string;
}

export interface TimelineBlock {
  id: string;
  time: string;
  title: string;
  kind: CalendarEventKind | 'focus' | 'break';
  description?: string;
}

export type ActivityKind =
  | 'task-completed'
  | 'ai-recommendation'
  | 'rescheduled'
  | 'calendar-update';

export interface ActivityItem {
  id: string;
  kind: ActivityKind;
  title: string;
  detail: string;
  /** Human-friendly relative time, e.g. "12m ago". */
  timeAgo: string;
}

export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
}
