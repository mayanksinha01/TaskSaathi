'use client';

import * as React from 'react';
import { Calendar, Clock, AlertTriangle, Plus, Trash2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useCreateTask } from '@/hooks/use-tasks';
import { toast } from 'sonner';
import type { ExtractedTask } from '@/services/intelligence-api';
import type { Priority } from '@/types/domain';

interface TaskImportDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  taskData: ExtractedTask | null;
  onImportComplete?: () => void;
}

export function TaskImportDialog({
  isOpen,
  onOpenChange,
  taskData,
  onImportComplete,
}: TaskImportDialogProps) {
  const createTask = useCreateTask();

  // Form states
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [deadline, setDeadline] = React.useState('');
  const [duration, setDuration] = React.useState(30);
  const [priority, setPriority] = React.useState<Priority>('medium');
  const [category, setCategory] = React.useState('General');
  const [subtasks, setSubtasks] = React.useState<string[]>([]);
  const [newSubtask, setNewSubtask] = React.useState('');

  // Sync state when taskData changes
  React.useEffect(() => {
    if (taskData) {
      setTitle(taskData.title || '');
      setDescription(taskData.description || '');
      setDuration(taskData.estimatedDuration || 30);
      setPriority((taskData.priority as Priority) || 'medium');
      setCategory(taskData.subject || 'General');

      // Setup deadline (convert ISO string to YYYY-MM-DD for date input)
      if (taskData.deadline) {
        const d = new Date(taskData.deadline);
        if (!isNaN(d.getTime())) {
          setDeadline(d.toISOString().split('T')[0]!);
        } else {
          setDeadline('');
        }
      } else {
        setDeadline('');
      }

      setSubtasks(taskData.suggestedSubtasks || []);
    }
  }, [taskData]);

  const handleAddSubtask = () => {
    if (newSubtask.trim()) {
      setSubtasks((prev) => [...prev, newSubtask.trim()]);
      setNewSubtask('');
    }
  };

  const handleRemoveSubtask = (index: number) => {
    setSubtasks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleImportSubmit = async () => {
    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }

    try {
      const formattedSubtasks = subtasks.map((st, index) => ({
        title: st,
        isCompleted: false,
        position: index,
      }));

      // Combine date and time for due date
      const dueDateIso = deadline ? new Date(deadline).toISOString() : null;

      await createTask.mutateAsync({
        title,
        description,
        status: 'todo',
        priority,
        category,
        tags: [category, 'imported'].filter(Boolean),
        dueDate: dueDateIso,
        estimatedDuration: duration,
        progress: 0,
        energyRequirement: 'medium',
        focusLevel: 'medium',
        subtasks: formattedSubtasks,
      });

      toast.success('Assignment imported to your planner!');
      onOpenChange(false);
      if (onImportComplete) onImportComplete();
    } catch {
      toast.error('Failed to import task');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-card border-border backdrop-blur-lg overflow-y-auto max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-semibold">
            <Sparkles className="h-5 w-5 text-primary animate-pulse" />
            Review Extracted Assignment
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-3">
          {/* Title */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground">Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Finish chemistry lab report"
              className="bg-muted/40"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Subject / Category */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Category / Subject</label>
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Mathematics"
                className="bg-muted/40"
              />
            </div>

            {/* Deadline */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" /> Due Date
              </label>
              <Input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="bg-muted/40"
              />
            </div>

            {/* Duration */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" /> Estimated Duration (minutes)
              </label>
              <Input
                type="number"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value) || 0)}
                className="bg-muted/40"
              />
            </div>

            {/* Priority */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" /> Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full h-10 rounded-lg border border-input bg-muted/40 px-3 text-sm outline-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground">Description</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Provide a description..."
              className="bg-muted/40 resize-none"
            />
          </div>

          {/* Checklist / Subtasks */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground">Suggested Subtasks</label>
            <div className="space-y-2">
              {subtasks.map((st, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-muted/30 border border-border/50 rounded-xl px-3 py-2 text-sm">
                  <span className="flex-1 truncate">{st}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSubtask(idx)}
                    className="text-muted-foreground hover:text-red-500 p-1"
                    aria-label="Remove subtask"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <Input
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                placeholder="Add subtask..."
                className="bg-muted/40 h-9"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
              />
              <Button type="button" onClick={handleAddSubtask} size="sm" className="h-9 gap-1 px-3">
                <Plus className="h-4 w-4" /> Add
              </Button>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 mt-4">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Discard
          </Button>
          <Button onClick={handleImportSubmit} disabled={createTask.isPending} className="gap-2">
            {createTask.isPending ? 'Importing...' : 'Import to Planner'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
