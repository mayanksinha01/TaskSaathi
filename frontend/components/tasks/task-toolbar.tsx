'use client';

import { ArrowDownUp, Search } from 'lucide-react';

import { Input } from '@/components/ui/input';
import type { Priority, TaskStatus } from '@/types/domain';

export interface ToolbarState {
  search: string;
  status: TaskStatus | '';
  priority: Priority | '';
  sortBy: string;
  order: 'asc' | 'desc';
}

interface TaskToolbarProps {
  state: ToolbarState;
  onChange: (patch: Partial<ToolbarState>) => void;
  /** Hide the status filter (e.g. on the Kanban board, where status = column). */
  hideStatus?: boolean;
}

const selectClass =
  'h-9 rounded-lg border border-border/60 bg-muted/40 px-2.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring';

export function TaskToolbar({ state, onChange, hideStatus }: TaskToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-[180px] flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={state.search}
          onChange={(e) => onChange({ search: e.target.value })}
          placeholder="Search tasks…"
          className="h-9 rounded-lg border-border/60 bg-muted/40 pl-9"
        />
      </div>

      {!hideStatus && (
        <select
          aria-label="Filter by status"
          className={selectClass}
          value={state.status}
          onChange={(e) => onChange({ status: e.target.value as TaskStatus | '' })}
        >
          <option value="">All statuses</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      )}

      <select
        aria-label="Filter by priority"
        className={selectClass}
        value={state.priority}
        onChange={(e) => onChange({ priority: e.target.value as Priority | '' })}
      >
        <option value="">All priorities</option>
        <option value="urgent">Urgent</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>

      <select
        aria-label="Sort by"
        className={selectClass}
        value={state.sortBy}
        onChange={(e) => onChange({ sortBy: e.target.value })}
      >
        <option value="created_at">Newest</option>
        <option value="due_date">Due date</option>
        <option value="priority">Priority</option>
        <option value="ai_priority_score">AI priority</option>
        <option value="title">Title</option>
      </select>

      <button
        type="button"
        aria-label="Toggle sort order"
        onClick={() => onChange({ order: state.order === 'asc' ? 'desc' : 'asc' })}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-border/60 bg-muted/40 text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowDownUp className="h-4 w-4" />
      </button>
    </div>
  );
}
