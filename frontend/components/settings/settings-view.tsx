'use client';

import * as React from 'react';
import {
  Settings,
  Bell,
  Sparkles,
  Trash2,
  Download,
  Upload,
  RefreshCw,
  Sliders,
  Languages,
  Loader2
} from 'lucide-react';
import {
  useSettings,
  useUpdateSettings,
  useResetSettings,
  useClearCompletedTasks,
  useClearAllLocalData
} from '@/hooks/use-settings';
import { cn } from '@/lib/utils';

export function SettingsView() {
  const { data: settings, isLoading } = useSettings();
  const updateSettings = useUpdateSettings();
  const resetSettings = useResetSettings();
  const clearCompleted = useClearCompletedTasks();
  const clearAll = useClearAllLocalData();

  const [activeTab, setActiveTab] = React.useState<'general' | 'planner' | 'ai' | 'notifications' | 'data' | 'danger'>('general');
  
  // Custom dialog confirmations
  const [showClearCompletedConfirm, setShowClearCompletedConfirm] = React.useState(false);
  const [showClearAllConfirm, setShowClearAllConfirm] = React.useState(false);
  const [showImportConfirm, setShowImportConfirm] = React.useState(false);
  const [importJsonData, setImportJsonData] = React.useState<Record<string, unknown> | null>(null);
  const [importError, setImportError] = React.useState<string | null>(null);

  // File input ref
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  if (isLoading || !settings) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const handleUpdate = (field: string, value: string | number | boolean) => {
    updateSettings.mutate({ [field]: value });
  };

  const handleReset = async () => {
    await resetSettings.mutateAsync();
  };

  // Export JSON
  const handleExportJson = async () => {
    try {
      const response = await fetch('/api/settings/export');
      const data = await response.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tasksaathi_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('JSON Export failed', err);
    }
  };

  // Export CSV
  const handleExportCsv = async () => {
    try {
      const response = await fetch('/api/settings/export?format=csv');
      const csvText = await response.text();
      const blob = new Blob([csvText], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tasksaathi_tasks_export_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('CSV Export failed', err);
    }
  };

  // File Select & Parsing
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (!json.tasks && !json.goals && !json.habits) {
          setImportError('Invalid backup file. Must contain tasks, goals, or habits.');
          return;
        }
        setImportJsonData(json);
        setImportError(null);
        setShowImportConfirm(true);
      } catch {
        setImportError('Failed to parse file as JSON.');
      }
    };
    reader.readAsText(file);
  };

  const handleImportRestore = async () => {
    if (!importJsonData) return;
    try {
      const response = await fetch('/api/settings/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(importJsonData),
      });
      if (response.ok) {
        setShowImportConfirm(false);
        setImportJsonData(null);
        alert('Data successfully imported and restored.');
        window.location.reload();
      } else {
        setImportError('Backend rejected the imported dataset.');
      }
    } catch {
      setImportError('Network error importing backup.');
    }
  };

  const handleClearCompleted = async () => {
    await clearCompleted.mutateAsync();
    setShowClearCompletedConfirm(false);
    alert('All completed tasks successfully cleared.');
  };

  const handleClearAll = async () => {
    await clearAll.mutateAsync();
    setShowClearAllConfirm(false);
    alert('All local database data has been deleted.');
    window.location.reload();
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'planner', label: 'Planner', icon: Sliders },
    { id: 'ai', label: 'AI Settings', icon: Sparkles },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'data', label: 'Data Management', icon: Download },
    { id: 'danger', label: 'Danger Zone', icon: Trash2 }
  ] as const;

  const ACCENT_COLORS = [
    { label: 'Indigo', value: '#6366f1' },
    { label: 'Purple', value: '#8b5cf6' },
    { label: 'Blue', value: '#3b82f6' },
    { label: 'Emerald', value: '#10b981' },
    { label: 'Rose', value: '#f43f5e' }
  ];

  return (
    <div className="grid gap-6 md:grid-cols-[240px_1fr] pb-12">
      {/* Sidebar Tabs */}
      <div className="flex flex-col space-y-1.5">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors text-left',
                activeTab === t.id
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Main Settings Panel */}
      <div className="rounded-3xl border border-border bg-card p-6 min-h-[450px]">
        {/* Tab 1: General */}
        {activeTab === 'general' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-1">General Preferences</h2>
              <p className="text-sm text-muted-foreground">Adjust language, themes, and global calendars.</p>
            </div>

            <div className="space-y-4">
              {/* Theme Selector */}
              <div className="grid gap-2 sm:grid-cols-2 sm:items-center">
                <div>
                  <label className="text-sm font-semibold">Theme Mode</label>
                  <p className="text-xs text-muted-foreground">Select system preference or custom modes.</p>
                </div>
                <div className="flex gap-2">
                  {['light', 'dark', 'system'].map((t) => (
                    <button
                      key={t}
                      onClick={() => handleUpdate('theme', t)}
                      className={cn(
                        'flex-1 py-1.5 rounded-xl border text-xs font-semibold capitalize',
                        settings.theme === t
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border bg-background hover:bg-muted'
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Accent Color picker */}
              <div className="grid gap-2 sm:grid-cols-2 sm:items-center border-t border-border pt-4">
                <div>
                  <label className="text-sm font-semibold">Accent Color</label>
                  <p className="text-xs text-muted-foreground">Personalize focus buttons and badges.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {ACCENT_COLORS.map((c) => (
                    <button
                      key={c.value}
                      onClick={() => handleUpdate('accentColor', c.value)}
                      className={cn(
                        'h-7 w-7 rounded-full border transition-all flex items-center justify-center',
                        settings.accentColor === c.value
                          ? 'border-foreground ring-2 ring-primary/30 scale-110'
                          : 'border-border'
                      )}
                      style={{ backgroundColor: c.value }}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>

              {/* Language */}
              <div className="grid gap-2 sm:grid-cols-2 sm:items-center border-t border-border pt-4">
                <div>
                  <label className="text-sm font-semibold flex items-center gap-1.5">
                    <Languages className="h-4 w-4 text-primary" /> Language
                  </label>
                  <p className="text-xs text-muted-foreground">Localization and speech outputs.</p>
                </div>
                <select
                  value={settings.language}
                  onChange={(e) => handleUpdate('language', e.target.value)}
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option value="en">English (US)</option>
                  <option value="es">Español (ES)</option>
                  <option value="fr">Français (FR)</option>
                  <option value="de">Deutsch (DE)</option>
                  <option value="hi">हिन्दी (IN)</option>
                </select>
              </div>

              {/* Week starts on */}
              <div className="grid gap-2 sm:grid-cols-2 sm:items-center border-t border-border pt-4">
                <div>
                  <label className="text-sm font-semibold">Week Starts On</label>
                  <p className="text-xs text-muted-foreground">First day of the week layout.</p>
                </div>
                <div className="flex gap-2">
                  {['Sunday', 'Monday'].map((day) => (
                    <button
                      key={day}
                      onClick={() => handleUpdate('weekStartsOn', day)}
                      className={cn(
                        'flex-1 py-1.5 rounded-xl border text-xs font-semibold',
                        settings.weekStartsOn === day
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border bg-background hover:bg-muted'
                      )}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Planner */}
        {activeTab === 'planner' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-1">Planner & Scheduler</h2>
              <p className="text-sm text-muted-foreground">Optimize default scheduling parameters and study intervals.</p>
            </div>

            <div className="space-y-4">
              {/* Working Hours */}
              <div className="grid gap-2 sm:grid-cols-2 sm:items-center">
                <div>
                  <label className="text-sm font-semibold">Preferred Working Hours</label>
                  <p className="text-xs text-muted-foreground">Define start and end times for planner runs.</p>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={settings.defaultWorkHoursStart}
                    onChange={(e) => handleUpdate('defaultWorkHoursStart', e.target.value)}
                    placeholder="09:00"
                    className="w-1/2 text-center rounded-xl border border-border bg-background px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={settings.defaultWorkHoursEnd}
                    onChange={(e) => handleUpdate('defaultWorkHoursEnd', e.target.value)}
                    placeholder="17:00"
                    className="w-1/2 text-center rounded-xl border border-border bg-background px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Break Duration */}
              <div className="grid gap-2 sm:grid-cols-2 sm:items-center border-t border-border pt-4">
                <div>
                  <label className="text-sm font-semibold">Break Duration</label>
                  <p className="text-xs text-muted-foreground">Rest period scheduled between work blocks.</p>
                </div>
                <select
                  value={settings.breakDuration}
                  onChange={(e) => handleUpdate('breakDuration', parseInt(e.target.value))}
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
                >
                  <option value="5">5 Minutes</option>
                  <option value="10">10 Minutes</option>
                  <option value="15">15 Minutes</option>
                  <option value="20">20 Minutes</option>
                  <option value="30">30 Minutes</option>
                </select>
              </div>

              {/* Focus Session Length */}
              <div className="grid gap-2 sm:grid-cols-2 sm:items-center border-t border-border pt-4">
                <div>
                  <label className="text-sm font-semibold">Focus block size (Pomodoro)</label>
                  <p className="text-xs text-muted-foreground">Session length before breaks.</p>
                </div>
                <select
                  value={settings.focusSessionLength}
                  onChange={(e) => handleUpdate('focusSessionLength', parseInt(e.target.value))}
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
                >
                  <option value="25">25 Minutes</option>
                  <option value="45">45 Minutes</option>
                  <option value="60">60 Minutes</option>
                  <option value="90">90 Minutes</option>
                </select>
              </div>

              {/* Scheduling Strategy */}
              <div className="grid gap-2 sm:grid-cols-2 sm:items-center border-t border-border pt-4">
                <div>
                  <label className="text-sm font-semibold">Scheduling Strategy</label>
                  <p className="text-xs text-muted-foreground">Default algorithm weight for tasks.</p>
                </div>
                <select
                  value={settings.preferredSchedulingStrategy}
                  onChange={(e) => handleUpdate('preferredSchedulingStrategy', e.target.value)}
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm capitalize"
                >
                  <option value="balanced">balanced</option>
                  <option value="frontload">frontload (heavier mornings)</option>
                  <option value="backload">backload (flexible timings)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: AI Settings */}
        {activeTab === 'ai' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-1">AI Engine Controls</h2>
              <p className="text-sm text-muted-foreground">Tune recommendation algorithms and voice assistant traits.</p>
            </div>

            <div className="space-y-4">
              {/* Style */}
              <div className="grid gap-2 sm:grid-cols-2 sm:items-center">
                <div>
                  <label className="text-sm font-semibold">AI Interaction Style</label>
                  <p className="text-xs text-muted-foreground">Determines assistant tone in recommendations.</p>
                </div>
                <select
                  value={settings.aiResponseStyle}
                  onChange={(e) => handleUpdate('aiResponseStyle', e.target.value)}
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm capitalize"
                >
                  <option value="coaching">coaching (motivational)</option>
                  <option value="concise">concise (factual summaries)</option>
                  <option value="detailed">detailed (step breakdown)</option>
                </select>
              </div>

              {/* Smart notification toggle */}
              <div className="flex items-center justify-between border-t border-border pt-4">
                <div>
                  <label className="text-sm font-semibold block">Smart AI Notifications</label>
                  <p className="text-xs text-muted-foreground">Alerts you only during optimal focus windows.</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.smartNotifications}
                  onChange={(e) => handleUpdate('smartNotifications', e.target.checked)}
                  className="h-5 w-5 rounded border-border bg-background text-primary"
                />
              </div>

              {/* Auto schedule toggle */}
              <div className="flex items-center justify-between border-t border-border pt-4">
                <div>
                  <label className="text-sm font-semibold block">Autonomously Schedule Tasks</label>
                  <p className="text-xs text-muted-foreground">Fills blank planner periods with low-risk tasks.</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoSchedule}
                  onChange={(e) => handleUpdate('autoSchedule', e.target.checked)}
                  className="h-5 w-5 rounded border-border bg-background text-primary"
                />
              </div>

              {/* Rescue Mode toggle */}
              <div className="flex items-center justify-between border-t border-border pt-4">
                <div>
                  <label className="text-sm font-semibold block">Rescue Mode Enabled</label>
                  <p className="text-xs text-muted-foreground">Triggers when tasks collide or deadlines accumulate.</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.rescueModeEnabled}
                  onChange={(e) => handleUpdate('rescueModeEnabled', e.target.checked)}
                  className="h-5 w-5 rounded border-border bg-background text-primary"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Notifications */}
        {activeTab === 'notifications' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-1">Notification Configurations</h2>
              <p className="text-sm text-muted-foreground">Set when and how you would like to be alerted.</p>
            </div>

            <div className="space-y-4">
              {/* Browser notifications */}
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-semibold block">Browser Push Notifications</label>
                  <p className="text-xs text-muted-foreground">Real-time alerts inside your browser.</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.browserNotifications}
                  onChange={(e) => handleUpdate('browserNotifications', e.target.checked)}
                  className="h-5 w-5 rounded border-border bg-background text-primary"
                />
              </div>

              {/* Email notifications */}
              <div className="flex items-center justify-between border-t border-border pt-4">
                <div>
                  <label className="text-sm font-semibold block">Email Digests</label>
                  <p className="text-xs text-muted-foreground">Weekly newsletters and review materials.</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.emailNotifications}
                  onChange={(e) => handleUpdate('emailNotifications', e.target.checked)}
                  className="h-5 w-5 rounded border-border bg-background text-primary"
                />
              </div>

              {/* Deadline reminders */}
              <div className="flex items-center justify-between border-t border-border pt-4">
                <div>
                  <label className="text-sm font-semibold block">Deadline Reminders</label>
                  <p className="text-xs text-muted-foreground">Get alerted 24 hours and 1 hour before due dates.</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.deadlineReminders}
                  onChange={(e) => handleUpdate('deadlineReminders', e.target.checked)}
                  className="h-5 w-5 rounded border-border bg-background text-primary"
                />
              </div>

              {/* Habit reminders */}
              <div className="flex items-center justify-between border-t border-border pt-4">
                <div>
                  <label className="text-sm font-semibold block">Habit Check-ins</label>
                  <p className="text-xs text-muted-foreground">Daily cues to complete logged activities.</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.habitReminders}
                  onChange={(e) => handleUpdate('habitReminders', e.target.checked)}
                  className="h-5 w-5 rounded border-border bg-background text-primary"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Data Management */}
        {activeTab === 'data' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-1">Data & Portability</h2>
              <p className="text-sm text-muted-foreground">Export, backup, or restore all your information.</p>
            </div>

            <div className="space-y-6">
              {/* Exports */}
              <div className="rounded-2xl border border-border p-4 space-y-3">
                <h4 className="text-sm font-semibold">Backup & Export</h4>
                <p className="text-xs text-muted-foreground">Export your planner datasets as JSON backups or flat CSV sheets.</p>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={handleExportJson}
                    className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold hover:bg-muted"
                  >
                    <Download className="h-3.5 w-3.5 text-primary" /> Export JSON
                  </button>
                  <button
                    onClick={handleExportCsv}
                    className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold hover:bg-muted"
                  >
                    <Download className="h-3.5 w-3.5 text-primary" /> Export CSV Tasks
                  </button>
                </div>
              </div>

              {/* Imports */}
              <div className="rounded-2xl border border-border p-4 space-y-3">
                <h4 className="text-sm font-semibold">Restore Backup</h4>
                <p className="text-xs text-muted-foreground">Import a previously downloaded `.json` file to restore all settings, tasks, goals, and habits. This will overwrite current database data.</p>
                
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileChange}
                  ref={fileInputRef}
                  className="hidden"
                />

                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 w-max rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
                  >
                    <Upload className="h-3.5 w-3.5" /> Upload Backup File
                  </button>
                  {importError && <p className="text-xs text-destructive">{importError}</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 6: Danger Zone */}
        {activeTab === 'danger' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-1 text-destructive">Danger Zone</h2>
              <p className="text-sm text-muted-foreground">Permanent cleanup operations that cannot be undone.</p>
            </div>

            <div className="space-y-4">
              {/* Reset Preferences */}
              <div className="flex items-center justify-between p-4 rounded-2xl border border-border bg-background">
                <div>
                  <h4 className="text-sm font-semibold">Reset Preferences</h4>
                  <p className="text-xs text-muted-foreground">Restores default planner schedules, theme and AI settings.</p>
                </div>
                <button
                  onClick={handleReset}
                  className="flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold hover:bg-muted"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-primary" /> Reset to defaults
                </button>
              </div>

              {/* Clear Completed Tasks */}
              <div className="flex items-center justify-between p-4 rounded-2xl border border-border bg-background">
                <div>
                  <h4 className="text-sm font-semibold">Clear Completed Tasks</h4>
                  <p className="text-xs text-muted-foreground">Deletes all finished tasks and subtasks from database archives.</p>
                </div>
                <button
                  onClick={() => setShowClearCompletedConfirm(true)}
                  className="flex items-center gap-1.5 rounded-xl border border-destructive/20 bg-destructive/10 text-destructive px-3 py-2 text-xs font-semibold hover:bg-destructive/20"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Clear Tasks
                </button>
              </div>

              {/* Reset/Factory Wipe */}
              <div className="flex items-center justify-between p-4 rounded-2xl border border-destructive/20 bg-destructive/5">
                <div>
                  <h4 className="text-sm font-semibold text-destructive">Delete Local Database Data</h4>
                  <p className="text-xs text-muted-foreground">Wipes all goals, tasks, subtasks, habits, files and timeline logs.</p>
                </div>
                <button
                  onClick={() => setShowClearAllConfirm(true)}
                  className="flex items-center gap-1.5 rounded-xl bg-destructive text-destructive-foreground px-3 py-2 text-xs font-semibold hover:opacity-90"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Factory Reset
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Dialogs */}
      {/* 1. Clear Completed Confirmation */}
      {showClearCompletedConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 space-y-4">
            <h3 className="text-lg font-bold">Clear Completed Tasks?</h3>
            <p className="text-xs text-muted-foreground">This will permanently delete all tasks marked as completed, including their historical logs. This action is irreversible.</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowClearCompletedConfirm(false)}
                className="rounded-xl border border-border px-3.5 py-1.5 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleClearCompleted}
                className="rounded-xl bg-destructive text-destructive-foreground px-3.5 py-1.5 text-xs font-semibold"
              >
                Clear Tasks
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Factory Reset Confirmation */}
      {showClearAllConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl border border-destructive/30 bg-card p-6 space-y-4">
            <h3 className="text-lg font-bold text-destructive">Factory Reset?</h3>
            <p className="text-xs text-muted-foreground">This will delete ALL database records. This includes all tasks, habits, metrics snapshots, goals, and uploaded assets. You will start with a fresh blank workspace.</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowClearAllConfirm(false)}
                className="rounded-xl border border-border px-3.5 py-1.5 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleClearAll}
                className="rounded-xl bg-destructive text-destructive-foreground px-3.5 py-1.5 text-xs font-semibold"
              >
                Wipe Workspace
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Import Restore Confirmation */}
      {showImportConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl border border-primary/30 bg-card p-6 space-y-4">
            <h3 className="text-lg font-bold">Restore Backup Database?</h3>
            <p className="text-xs text-muted-foreground">This will replace your current workspace database content with the entries inside the uploaded backup file. This cannot be undone.</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setShowImportConfirm(false);
                  setImportJsonData(null);
                }}
                className="rounded-xl border border-border px-3.5 py-1.5 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleImportRestore}
                className="rounded-xl bg-primary text-primary-foreground px-3.5 py-1.5 text-xs font-semibold"
              >
                Confirm Restore
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
