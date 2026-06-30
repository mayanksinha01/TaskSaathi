import type { Task } from '@/types/domain';

/**
 * Fallback task data shaped like the backend `TaskRead` response. Used by
 * AI Home widgets when the backend API is unavailable so the demo keeps
 * working offline. Live data comes from the API via TanStack Query.
 */
function task(partial: Partial<Task> & Pick<Task, 'id' | 'title' | 'status' | 'priority'>): Task {
  return {
    description: null,
    category: 'General',
    tags: [],
    dueDate: null,
    estimatedDuration: 30,
    progress: partial.status === 'done' ? 100 : 0,
    aiPriorityScore: 0.5,
    riskScore: 0.2,
    predictedCompletionTime: null,
    suggestedStartTime: null,
    energyRequirement: 'medium',
    focusLevel: 'medium',
    aiGenerated: false,
    subtasks: [],
    createdAt: '2026-06-30T08:00:00Z',
    updatedAt: '2026-06-30T08:00:00Z',
    ...partial,
  };
}

export const fallbackTasks: Task[] = [
  task({ id: 'tsk_001', title: 'Finish DBMS assignment (ER diagrams)', status: 'in_progress', priority: 'high', category: 'Coursework', estimatedDuration: 180, progress: 66, dueDate: '2026-06-30T23:59:00Z' }),
  task({ id: 'tsk_002', title: 'Interview preparation — system design', status: 'in_progress', priority: 'urgent', category: 'Career', estimatedDuration: 120, progress: 25, dueDate: '2026-07-01T18:00:00Z' }),
  task({ id: 'tsk_003', title: 'Review pull requests for capstone repo', status: 'done', priority: 'medium', category: 'Project', estimatedDuration: 45 }),
  task({ id: 'tsk_004', title: 'Read 20 pages of "Designing Data-Intensive Apps"', status: 'todo', priority: 'low', category: 'Learning', estimatedDuration: 40 }),
  task({ id: 'tsk_005', title: 'Draft slides for hackathon demo', status: 'todo', priority: 'high', category: 'Project', estimatedDuration: 90, dueDate: '2026-07-01T18:00:00Z' }),
];
