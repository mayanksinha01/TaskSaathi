'use client';

import * as React from 'react';
import {
  Zap,
  Plus,
  Trash2,
  Play,
  CheckCircle,
  AlertCircle,
  Loader2,
  Sparkles,
} from 'lucide-react';

import {
  useAutomationRules,
  useCreateAutomationRule,
  useDeleteAutomationRule,
  useExecuteWorkflow,
} from '@/hooks/use-integrations';

export default function AutomationsPage() {
  const { data: rules, isLoading, refetch } = useAutomationRules();
  const createRule = useCreateAutomationRule();
  const deleteRule = useDeleteAutomationRule();
  const executeWorkflow = useExecuteWorkflow();

  const [title, setTitle] = React.useState('');
  const [triggerType, setTriggerType] = React.useState('task_completed');
  const [actionType, setActionType] = React.useState('mark_habit_complete');
  const [notificationMessage, setNotificationMessage] = React.useState('');
  const [workflowFeedback, setWorkflowFeedback] = React.useState<{
    status: 'success' | 'failed';
    message: string;
  } | null>(null);

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const payload = {
      title: title.trim(),
      triggerType,
      actionType,
      actionConfig: actionType === 'notify_user' && notificationMessage ? { message: notificationMessage } : null,
    };

    createRule.mutate(payload, {
      onSuccess: () => {
        setTitle('');
        setNotificationMessage('');
        refetch();
      },
    });
  };

  const handleDeleteRule = (ruleId: string) => {
    if (confirm('Are you sure you want to delete this automation rule?')) {
      deleteRule.mutate(ruleId, {
        onSuccess: () => refetch(),
      });
    }
  };

  const handleRunWorkflow = (action: 'create_subtasks' | 'reschedule_planner' | 'suggest_focus_session' | 'move_overdue_work') => {
    setWorkflowFeedback(null);
    let targetId: string | undefined = undefined;
    
    if (action === 'create_subtasks') {
      const taskPrompt = prompt('Enter a Task ID to break down into subtasks (or cancel for demo):');
      if (taskPrompt === null) return;
      if (taskPrompt.trim()) {
        targetId = taskPrompt.trim();
      } else {
        // Fallback target ID for demo
        targetId = 'e2c24c29-3733-40a2-9d33-bc426b38c202';
      }
    }

    executeWorkflow.mutate(
      { action, targetId },
      {
        onSuccess: (data) => {
          if (data.status === 'success') {
            let msg = 'AI action executed successfully.';
            if (action === 'suggest_focus_session') {
              msg = 'Deep Focus Block analysis complete! Focus suggestion alert queued in Notifications.';
            } else if (action === 'move_overdue_work') {
              msg = `Overdue rollover complete! Rolled overdue items forward to tomorrow.`;
            } else if (action === 'create_subtasks') {
              msg = `AI subtask breakdown complete! Generated task breakdown steps.`;
            } else if (action === 'reschedule_planner') {
              msg = 'Planner auto-scheduler complete! Focus starts and completions re-organized.';
            }
            setWorkflowFeedback({ status: 'success', message: msg });
          } else {
            setWorkflowFeedback({ status: 'failed', message: data.errorMessage || 'Workflow action execution failed.' });
          }
        },
        onError: (err: Error) => {
          setWorkflowFeedback({ status: 'failed', message: err.message || 'Execution error.' });
        },
      }
    );
  };

  const triggerLabels: Record<string, string> = {
    task_completed: 'Task is completed',
    meeting_added: 'Meeting is added to calendar',
    deadline_changed: 'Task deadline is changed',
    ocr_completed: 'Document upload or scan finishes',
  };

  const actionLabels: Record<string, string> = {
    mark_habit_complete: 'Auto-mark related habit as complete',
    regenerate_planner: 'Regenerate daily planner suggestions',
    reschedule_work: 'Reschedule overlapping tasks priorities',
    notify_user: 'Send system notification alert',
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6 md:p-8">
      {/* Top Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Zap className="h-8 w-8 text-primary animate-pulse" /> Automations
        </h1>
        <p className="text-sm text-muted-foreground">
          Build smart event-driven triggers and orchestrate autonomous AI planning workflows.
        </p>
      </div>

      {/* Main Grid: Rules Builder & Rules List */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Side: Rule Builder Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-foreground mb-4">Create New Rule</h3>
            <form onSubmit={handleCreateRule} className="space-y-4">
              {/* Rule Title */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase">Rule Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Complete Habit on Task Finish"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Trigger Selection */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase">When (Trigger Event)</label>
                <select
                  value={triggerType}
                  onChange={(e) => setTriggerType(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="task_completed">Task is Completed</option>
                  <option value="meeting_added">Calendar Meeting is Added</option>
                  <option value="deadline_changed">Deadline / Due Date Changes</option>
                  <option value="ocr_completed">Document OCR Import Finishes</option>
                </select>
              </div>

              {/* Action Selection */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase">Then (Execute Action)</label>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="mark_habit_complete">Auto-complete Related Habit</option>
                  <option value="regenerate_planner">Prompt Planner Update</option>
                  <option value="reschedule_work">Reschedule Overlapping Work</option>
                  <option value="notify_user">Send Notification Alert</option>
                </select>
              </div>

              {/* Optional Action Config Details */}
              {actionType === 'notify_user' && (
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Notification message</label>
                  <input
                    type="text"
                    placeholder="e.g. Great job completing your homework today!"
                    value={notificationMessage}
                    onChange={(e) => setNotificationMessage(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={createRule.isPending}
                className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2.5 text-xs font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50 mt-2"
              >
                {createRule.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Save Automation Rule
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Active Rules List */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm flex-1">
            <h3 className="text-lg font-semibold text-foreground mb-4">Active Rules</h3>
            <div className="space-y-4">
              {isLoading ? (
                <div className="flex items-center justify-center py-10">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : rules && rules.length > 0 ? (
                rules.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex items-start justify-between rounded-xl border border-border bg-muted/30 p-4 hover:border-primary/30 transition-all"
                  >
                    <div className="space-y-1.5 pr-4">
                      <h4 className="font-semibold text-sm text-foreground">{rule.title}</h4>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                        <span className="font-medium text-primary bg-primary/5 px-2 py-0.5 rounded-lg">IF</span>
                        <span>{triggerLabels[rule.triggerType]}</span>
                        <span className="font-medium text-primary bg-primary/5 px-2 py-0.5 rounded-lg">THEN</span>
                        <span>{actionLabels[rule.actionType]}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteRule(rule.id)}
                      className="text-muted-foreground hover:text-red-500 p-1.5 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                      title="Delete Rule"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 border border-dashed border-border rounded-xl">
                  <Zap className="h-8 w-8 text-muted-foreground/60 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground font-medium">No custom automation rules active.</p>
                  <p className="text-[10px] text-muted-foreground mt-1 max-w-[240px] mx-auto">
                    Use the rules builder panel to automatically link triggers and actions.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Section: AI Autonomous Workflow Controls */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400">
            <Sparkles className="h-4.5 w-4.5" />
          </span>
          <div>
            <h3 className="text-lg font-semibold text-foreground">AI Autonomous Workflows</h3>
            <p className="text-xs text-muted-foreground">
              Orchestrate the smart backend engine tasks manually. AI handles planner conflicts and priority re-ranking.
            </p>
          </div>
        </div>

        {/* Action Controls Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mt-6">
          {/* Create Subtasks */}
          <div className="rounded-xl border border-border bg-muted/20 p-4 flex flex-col justify-between hover:border-primary/20 transition-all">
            <div>
              <h4 className="font-semibold text-sm text-foreground">Task Subtasks Generator</h4>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Breaks down large study objectives or tasks into detailed checklists of granular steps.
              </p>
            </div>
            <button
              onClick={() => handleRunWorkflow('create_subtasks')}
              disabled={executeWorkflow.isPending}
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-input bg-background py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Play className="h-3 w-3 text-primary" /> Generate Subtasks
            </button>
          </div>

          {/* Reschedule Overdue Work */}
          <div className="rounded-xl border border-border bg-muted/20 p-4 flex flex-col justify-between hover:border-primary/20 transition-all">
            <div>
              <h4 className="font-semibold text-sm text-foreground">Reschedule Overdue Work</h4>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Scans overdue tasks due in the past and automatically rolls their target dates forward to tomorrow.
              </p>
            </div>
            <button
              onClick={() => handleRunWorkflow('move_overdue_work')}
              disabled={executeWorkflow.isPending}
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-input bg-background py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Play className="h-3 w-3 text-primary" /> Run Overdue Rollover
            </button>
          </div>

          {/* Suggest Deep Focus Session */}
          <div className="rounded-xl border border-border bg-muted/20 p-4 flex flex-col justify-between hover:border-primary/20 transition-all">
            <div>
              <h4 className="font-semibold text-sm text-foreground">Suggest Deep Focus Session</h4>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Analyzes tomorrow&apos;s calendar for open slots and queues a recommendation alert for deep focus time blocks.
              </p>
            </div>
            <button
              onClick={() => handleRunWorkflow('suggest_focus_session')}
              disabled={executeWorkflow.isPending}
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-input bg-background py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Play className="h-3 w-3 text-primary" /> Suggest Focus Block
            </button>
          </div>

          {/* Optimize Daily Planner */}
          <div className="rounded-xl border border-border bg-muted/20 p-4 flex flex-col justify-between hover:border-primary/20 transition-all">
            <div>
              <h4 className="font-semibold text-sm text-foreground">Auto-Optimize Planner</h4>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Reschedules predicted completion times andSuggested Start Times for uncompleted planner items.
              </p>
            </div>
            <button
              onClick={() => handleRunWorkflow('reschedule_planner')}
              disabled={executeWorkflow.isPending}
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-input bg-background py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Play className="h-3 w-3 text-primary" /> Run Auto-scheduler
            </button>
          </div>
        </div>

        {/* Feedback Messages */}
        {executeWorkflow.isPending && (
          <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground bg-muted/50 p-3 rounded-xl border border-border">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
            <span>AI agent is executing automation workflow...</span>
          </div>
        )}

        {workflowFeedback && (
          <div
            className={`flex items-start gap-2 mt-4 text-xs p-3 rounded-xl border ${
              workflowFeedback.status === 'success'
                ? 'border-emerald-200 bg-emerald-50/20 text-emerald-800'
                : 'border-red-200 bg-red-50/20 text-red-800'
            }`}
          >
            {workflowFeedback.status === 'success' ? (
              <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="font-semibold capitalize">{workflowFeedback.status} Execution</p>
              <p className="text-muted-foreground mt-0.5">{workflowFeedback.message}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
