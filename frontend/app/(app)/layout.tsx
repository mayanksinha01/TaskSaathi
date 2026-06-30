import { AppShell } from '@/components/layout/app-shell';
import { TaskComposerDialog } from '@/components/tasks/task-composer-dialog';
import { ProtectedRoute } from '@/components/auth/protected-route';

/** Shared shell (sidebar + top nav + AI chat rail) for all app routes. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <AppShell>{children}</AppShell>
      {/* Global task create/edit dialog — opened from the FAB, Tasks page, or details. */}
      <TaskComposerDialog />
    </ProtectedRoute>
  );
}
