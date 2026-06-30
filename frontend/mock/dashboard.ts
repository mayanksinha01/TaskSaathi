import type { ActivityItem, Priority, TimelineBlock } from '@/types/domain';

/** Headline numbers for the AI Briefing hero. */
export interface BriefingSummaryItem {
  label: string;
  count: number;
}

export const briefing = {
  summary: [
    { label: 'Assignments', count: 2 },
    { label: 'Interview', count: 1 },
    { label: 'Meetings', count: 3 },
    { label: 'High-priority deadline', count: 1 },
  ] as BriefingSummaryItem[],
  estimatedProductiveHours: 6.5,
  focusScore: 82,
  momentum: 80,
};

/** AI recommendation card content. */
export const recommendation = {
  message:
    'I noticed your DBMS assignment has only 2 hours of work completed. I recommend postponing Interview Preparation until 8 PM. This increases your completion probability from 64% to 91%.',
  probabilityBefore: 64,
  probabilityAfter: 91,
};

/** Deadline risk card. */
export const deadlineRisk = {
  task: 'DBMS Assignment',
  riskPercent: 36, // higher = riskier
  completionProbability: 64,
  priority: 'high' as Priority,
  remaining: '5h 12m',
  dueLabel: 'Today, 11:59 PM',
};

/** Focus session (Pomodoro) card. */
export const focusSession = {
  currentTask: 'DBMS Assignment — ER diagrams',
  totalMinutes: 25,
  remainingMinutes: 18,
  completedPomodoros: 2,
  targetPomodoros: 4,
  motivation: 'Two more focused sprints and the hardest part is behind you. Lock in. 🔒',
};

/** Smart timeline blocks for today. */
export const timeline: TimelineBlock[] = [
  { id: 'tl_01', time: '08:00', title: 'Breakfast', kind: 'break' },
  { id: 'tl_02', time: '09:00', title: 'Study', kind: 'study', description: 'System design fundamentals' },
  { id: 'tl_03', time: '11:00', title: 'Meeting', kind: 'meeting', description: 'Capstone sync' },
  { id: 'tl_04', time: '13:00', title: 'Lunch', kind: 'break' },
  { id: 'tl_05', time: '15:00', title: 'Coding', kind: 'focus', description: 'DBMS assignment' },
  { id: 'tl_06', time: '18:00', title: 'Gym', kind: 'personal' },
  { id: 'tl_07', time: '20:00', title: 'Interview Prep', kind: 'task', description: 'Mock questions + review' },
];

/** Recent activity feed. */
export const recentActivity: ActivityItem[] = [
  {
    id: 'act_01',
    kind: 'task-completed',
    title: 'Completed “Review pull requests”',
    detail: '45 min · Project',
    timeAgo: '12m ago',
  },
  {
    id: 'act_02',
    kind: 'ai-recommendation',
    title: 'AI rebalanced your evening',
    detail: 'Interview prep moved to 8:15 PM',
    timeAgo: '40m ago',
  },
  {
    id: 'act_03',
    kind: 'rescheduled',
    title: 'Rescheduled “Reading sprint”',
    detail: 'Moved to Saturday 10:00 AM',
    timeAgo: '1h ago',
  },
  {
    id: 'act_04',
    kind: 'calendar-update',
    title: 'New event: Mock Interview',
    detail: 'Tomorrow · 11:00 AM',
    timeAgo: '2h ago',
  },
  {
    id: 'act_05',
    kind: 'task-completed',
    title: 'Completed “Standup notes”',
    detail: '25 min · Work',
    timeAgo: '3h ago',
  },
];

/** Daily motivational quotes — one is chosen at render time. */
export const dailyQuotes: { quote: string; author: string }[] = [
  { quote: 'Discipline is choosing between what you want now and what you want most.', author: 'Abraham Lincoln' },
  { quote: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { quote: 'Focus is the art of knowing what to ignore.', author: 'James Clear' },
  { quote: 'You do not rise to the level of your goals. You fall to the level of your systems.', author: 'James Clear' },
  { quote: 'Action is the foundational key to all success.', author: 'Pablo Picasso' },
];
