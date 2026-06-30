/** Mock analytics datasets for the Recharts productivity widgets. */

export interface DailyProductivity {
  day: string;
  productivity: number; // 0-100 score
  focusHours: number;
  completed: number; // tasks completed
  planned: number; // tasks planned
  momentum: number; // 0-100 rolling momentum
}

export const weeklyAnalytics: DailyProductivity[] = [
  { day: 'Mon', productivity: 72, focusHours: 4.5, completed: 6, planned: 8, momentum: 64 },
  { day: 'Tue', productivity: 81, focusHours: 5.2, completed: 7, planned: 8, momentum: 70 },
  { day: 'Wed', productivity: 68, focusHours: 3.8, completed: 5, planned: 9, momentum: 66 },
  { day: 'Thu', productivity: 90, focusHours: 6.1, completed: 9, planned: 9, momentum: 78 },
  { day: 'Fri', productivity: 85, focusHours: 5.6, completed: 8, planned: 10, momentum: 82 },
  { day: 'Sat', productivity: 60, focusHours: 2.9, completed: 4, planned: 6, momentum: 75 },
  { day: 'Sun', productivity: 77, focusHours: 4.0, completed: 5, planned: 6, momentum: 80 },
];

/** Headline analytics stats. */
export const analyticsSummary = {
  weeklyProductivity: 76, // avg %
  productivityDelta: 8, // vs last week (%)
  totalFocusHours: 32.1,
  focusHoursDelta: 3.4,
  completionRate: 84, // %
  completionDelta: 5,
  momentum: 80,
  momentumDelta: 6,
};
