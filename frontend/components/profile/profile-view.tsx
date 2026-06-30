'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Briefcase,
  Building2,
  MapPin,
  Clock,
  Calendar,
  Activity,
  CheckCircle,
  FileText,
  Mic,
  CalendarDays,
  Award,
  Edit3,
  Check,
  X,
  Loader2,
  Flame,
  Brain,
  Trophy
} from 'lucide-react';
import { useProfile, useUpdateProfile, useProfileStats, useProfileActivity } from '@/hooks/use-profile';
import { cn } from '@/lib/utils';

export function ProfileView() {
  const { data: profile, isLoading: isProfileLoading } = useProfile();
  const { data: stats, isLoading: isStatsLoading } = useProfileStats();
  const { data: activities = [] } = useProfileActivity();
  const updateProfile = useUpdateProfile();

  const [isEditing, setIsEditing] = React.useState(false);
  const [form, setForm] = React.useState({
    fullName: '',
    username: '',
    email: '',
    occupation: '',
    organization: '',
    bio: '',
    timezone: '',
    preferredWorkingHoursStart: '',
    preferredWorkingHoursEnd: '',
    avatarUrl: ''
  });

  React.useEffect(() => {
    if (profile) {
      setForm({
        fullName: profile.fullName || '',
        username: profile.username || '',
        email: profile.email || '',
        occupation: profile.occupation || '',
        organization: profile.organization || '',
        bio: profile.bio || '',
        timezone: profile.timezone || '',
        preferredWorkingHoursStart: profile.preferredWorkingHoursStart || '09:00',
        preferredWorkingHoursEnd: profile.preferredWorkingHoursEnd || '17:00',
        avatarUrl: profile.avatarUrl || ''
      });
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile.mutateAsync(form);
    setIsEditing(false);
  };

  if (isProfileLoading || isStatsLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Predefined Achievements/Badges
  const achievements = [
    {
      title: 'Habit Hero',
      desc: 'Maintained a 7-day habit streak',
      icon: Flame,
      color: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
      unlocked: (stats?.currentStreak ?? 0) >= 7,
      progress: Math.min(100, Math.round(((stats?.currentStreak ?? 0) / 7) * 100))
    },
    {
      title: 'Deep Focus Master',
      desc: 'Logged over 10 hours of deep work',
      icon: Brain,
      color: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
      unlocked: (stats?.deepWorkHours ?? 0) >= 10,
      progress: Math.min(100, Math.round(((stats?.deepWorkHours ?? 0) / 10) * 100))
    },
    {
      title: 'Task Conqueror',
      desc: 'Completed 20 tasks in total',
      icon: CheckCircle,
      color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
      unlocked: (stats?.tasksCompleted ?? 0) >= 20,
      progress: Math.min(100, Math.round(((stats?.tasksCompleted ?? 0) / 20) * 100))
    },
    {
      title: 'Elite Performer',
      desc: 'Achieved a weekly completion rate of 90%',
      icon: Trophy,
      color: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
      unlocked: (stats?.weeklyCompletionRate ?? 0) >= 90,
      progress: Math.min(100, Math.round(((stats?.weeklyCompletionRate ?? 0) / 90) * 100))
    }
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Profile Header / Cover & Avatar */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card">
        {/* Banner cover */}
        <div className="h-32 w-full bg-gradient-to-r from-primary/30 to-purple-500/30" />

        <div className="p-6 pt-0 sm:flex sm:items-end sm:space-x-5">
          <div className="-mt-16 flex justify-center sm:mt-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={profile?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80'}
              alt="Avatar"
              className="h-28 w-28 rounded-2xl border-4 border-card object-cover bg-muted shadow-lg"
            />
          </div>

          <div className="mt-6 sm:mt-0 sm:flex-1 sm:flex sm:items-center sm:justify-between sm:space-x-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-foreground">{profile?.fullName}</h1>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary capitalize">
                  {profile?.occupation || 'Developer'}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">@{profile?.username || 'user'}</p>
            </div>

            <div className="mt-4 flex flex-col justify-stretch space-y-2 sm:mt-0 sm:flex-row sm:space-y-0 sm:space-x-3">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity"
              >
                {isEditing ? <X className="h-4 w-4" /> : <Edit3 className="h-4 w-4" />}
                {isEditing ? 'Cancel Edit' : 'Edit Profile'}
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-border p-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-primary" />
            <span>{profile?.occupation || 'Developer'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" />
            <span>{profile?.organization || 'TaskSaathi'}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            <span>{profile?.timezone || 'UTC'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            <span>Joined {profile ? new Date(profile.createdAt).toLocaleDateString() : ''}</span>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isEditing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleSave} className="rounded-3xl border border-primary/30 bg-card p-6 space-y-4">
              <h3 className="text-lg font-semibold">Update Profile Information</h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Full Name</label>
                  <input
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Username</label>
                  <input
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Email</label>
                  <input
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Avatar URL</label>
                  <input
                    value={form.avatarUrl}
                    onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Occupation</label>
                  <input
                    value={form.occupation}
                    onChange={(e) => setForm({ ...form, occupation: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Organization / College</label>
                  <input
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Preferred Work Start (HH:MM)</label>
                  <input
                    value={form.preferredWorkingHoursStart}
                    onChange={(e) => setForm({ ...form, preferredWorkingHoursStart: e.target.value })}
                    placeholder="09:00"
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Preferred Work End (HH:MM)</label>
                  <input
                    value={form.preferredWorkingHoursEnd}
                    onChange={(e) => setForm({ ...form, preferredWorkingHoursEnd: e.target.value })}
                    placeholder="17:00"
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Bio</label>
                  <textarea
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    rows={3}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                >
                  <Check className="h-4 w-4" /> Save Details
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Productivity Statistics Grid */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        {/* Momentum Score */}
        <div className="rounded-3xl border border-border bg-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Productivity Score</span>
            <Activity className="h-4 w-4 text-primary" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-foreground">{stats?.productivityScore}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
            <div className="h-full bg-primary" style={{ width: `${stats?.productivityScore}%` }} />
          </div>
        </div>

        {/* Tasks Completed */}
        <div className="rounded-3xl border border-border bg-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Tasks Completed</span>
            <CheckCircle className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-foreground">{stats?.tasksCompleted}</span>
            <span className="text-xs text-muted-foreground">done</span>
          </div>
          <p className="text-xs text-muted-foreground">{stats?.activeTasks} active tasks pending</p>
        </div>

        {/* Habit Streak */}
        <div className="rounded-3xl border border-border bg-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Habit Streak</span>
            <Flame className="h-4 w-4 text-orange-500" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-foreground">{stats?.currentStreak}d</span>
            <span className="text-xs text-muted-foreground">current</span>
          </div>
          <p className="text-xs text-muted-foreground">Longest streak: {stats?.longestStreak}d</p>
        </div>

        {/* Deep Work Hours */}
        <div className="rounded-3xl border border-border bg-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Deep Work Time</span>
            <Clock className="h-4 w-4 text-purple-500" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-foreground">{stats?.deepWorkHours}h</span>
          </div>
          <p className="text-xs text-muted-foreground">Weekly completion: {stats?.weeklyCompletionRate.toFixed(0)}%</p>
        </div>
      </div>

      {/* 3. Achievements Section */}
      <div className="rounded-3xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Achievements & Badges</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {achievements.map((a, i) => {
            const Icon = a.icon;
            return (
              <div
                key={i}
                className={cn(
                  'rounded-2xl border p-4 space-y-3 transition-opacity',
                  a.unlocked ? 'border-primary/20 bg-background/50' : 'opacity-60 bg-muted/20 border-border'
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl border', a.color)}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold">{a.title}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-1">{a.desc}</p>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-2xs text-muted-foreground">
                    <span>{a.unlocked ? 'Unlocked' : 'In Progress'}</span>
                    <span>{a.progress}%</span>
                  </div>
                  <div className="h-1 w-full rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-primary" style={{ width: `${a.progress}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Two Column Timeline and Simple Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Activity Timeline */}
        <div className="rounded-3xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold">Recent Activity</h3>
            <span className="text-xs text-muted-foreground">Latest actions</span>
          </div>

          {activities.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">No recent activity logged yet.</div>
          ) : (
            <div className="relative border-l border-border pl-4 space-y-5">
              {activities.map((act) => {
                let color = 'bg-primary';
                let Icon = FileText;
                if (act.activityType === 'task_complete') {
                  color = 'bg-emerald-500';
                  Icon = CheckCircle;
                } else if (act.activityType === 'ocr_import') {
                  color = 'bg-blue-500';
                  Icon = FileText;
                } else if (act.activityType === 'voice_note') {
                  color = 'bg-purple-500';
                  Icon = Mic;
                } else if (act.activityType === 'planner_generate') {
                  color = 'bg-amber-500';
                  Icon = CalendarDays;
                }

                return (
                  <div key={act.id} className="relative">
                    {/* Icon indicator */}
                    <span className={cn('absolute -left-7 top-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-card text-white', color)}>
                      <Icon className="h-3 w-3" />
                    </span>
                    <div className="space-y-0.5">
                      <h4 className="text-sm font-semibold">{act.title}</h4>
                      {act.details && <p className="text-xs text-muted-foreground">{act.details}</p>}
                      <span className="text-2xs text-muted-foreground block">
                        {new Date(act.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Dynamic Consistency / Productivity Charts */}
        <div className="rounded-3xl border border-border bg-card p-6 space-y-6">
          <h3 className="text-base font-semibold">Weekly Productivity Trends</h3>

          {/* Task Completion by Priority levels */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-muted-foreground">Task Completion by Priority</h4>
            
            <div className="space-y-2">
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>Urgent & High</span>
                  <span className="font-semibold text-destructive">85%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-destructive" style={{ width: '85%' }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>Medium Priority</span>
                  <span className="font-semibold text-primary">70%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: '70%' }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>Low Priority</span>
                  <span className="font-semibold text-emerald-500">92%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: '92%' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Habit Consistency bar chart */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-muted-foreground">Habit Consistency (Last 7 Days)</h4>
            <div className="flex items-end justify-between h-20 pt-2 border-b border-border px-2">
              {[80, 100, 60, 90, 100, 40, 100].map((v, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5 w-7">
                  <div className="h-16 w-3 bg-muted rounded-full overflow-hidden flex items-end">
                    <div className="bg-primary w-full rounded-full" style={{ height: `${v}%` }} />
                  </div>
                  <span className="text-2xs text-muted-foreground">
                    {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
