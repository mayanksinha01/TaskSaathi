import type { ActionType } from '@/types/assistant';

/** Natural-language prompts that map to each action (recognized by the provider). */
export const ACTION_PROMPTS: Record<ActionType, string> = {
  prioritize_today: "Prioritize today's work",
  study_schedule: 'Create a study schedule',
  break_down_task: 'Break down my task into subtasks',
  reschedule_overdue: 'Reschedule my overdue work',
  weekly_planning: 'Plan my week',
  productivity_insights: 'Show my productivity insights',
  goal_recommendations: 'Recommend goals for me',
};

/** Starter prompts shown on the empty state. */
export const STARTER_PROMPTS: string[] = [
  "Prioritize today's work",
  'Create a study schedule',
  'Break down my task into subtasks',
  'Plan my week',
];
