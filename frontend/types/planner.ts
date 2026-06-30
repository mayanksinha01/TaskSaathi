/** Types for the planning engine — mirror the backend camelCase JSON. */

export type BlockType = 'task' | 'break' | 'lunch' | 'meeting' | 'study' | 'personal' | 'deadline';

export interface SchedulingConflict {
  id: string;
  type: 'deadline_risk' | 'overload' | 'unscheduled' | 'overlap';
  title: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
  taskId?: string | null;
}

export interface PlannerRecommendation {
  id: string;
  title: string;
  message: string;
  actionType: string;
  taskId?: string | null;
  alternativeSlots?: string[];
}

export interface ScheduleBlock {
  id: string;
  taskId?: string | null;
  title: string;
  start: string; // local ISO datetime (no timezone)
  end: string;
  durationMinutes: number;
  type: BlockType;
  priority?: string | null;
  category?: string | null;
  reason?: string | null;
}

export interface DaySummary {
  date: string;
  candidates: number;
  scheduled: number;
  unscheduled: number;
  focusMinutes: number;
  utilization: number;
  overdue: number;
}

export interface DaySchedule {
  date: string;
  blocks: ScheduleBlock[];
  unscheduledTaskIds: string[];
  summary: DaySummary;
  conflicts: SchedulingConflict[];
  recommendations: PlannerRecommendation[];
}

export interface WeekSummary {
  scheduled: number;
  unscheduled: number;
  focusMinutes: number;
}

export interface WeekSchedule {
  weekStart: string;
  days: DaySchedule[];
  summary: WeekSummary;
  conflicts: SchedulingConflict[];
  recommendations: PlannerRecommendation[];
}

export interface SubtaskSuggestion {
  title: string;
  estimatedMinutes: number;
  order: number;
}

export interface BreakdownResponse {
  taskId?: string | null;
  title: string;
  totalMinutes: number;
  subtasks: SubtaskSuggestion[];
}

export interface BreakdownInput {
  taskId?: string;
  title?: string;
  description?: string | null;
  estimatedDuration?: number;
}
