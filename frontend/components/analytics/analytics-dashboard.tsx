'use client';

import * as React from 'react';
import {
  AreaChart,
  Area,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Brain,
  Flame,
  Target,
  TrendingUp,
  RefreshCcw,
  Loader2,
  Lightbulb,
  Trophy,
  AlertCircle,
} from 'lucide-react';
import { SectionCard } from '@/components/common/section-card';
import {
  useAnalyticsSummary,
  useProductivityTrend,
  useInsights,
  useReport,
  useRecalculateAnalytics,
} from '@/hooks/use-analytics';
import { cn } from '@/lib/utils';

// ---- Productivity Gauge ----
interface ProductivityGaugeProps {
  score: number;
  label?: string;
}

export function ProductivityGauge({ score, label = 'Productivity Score' }: ProductivityGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const color =
    clamped >= 75 ? '#10B981' : clamped >= 50 ? '#4F46E5' : clamped >= 25 ? '#F59E0B' : '#EF4444';

  const radius = 52;
  const circumference = Math.PI * radius; // half circle
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex items-end justify-center">
        <svg width={130} height={72} viewBox="0 0 130 72" className="overflow-visible">
          {/* Track */}
          <path
            d="M 13 65 A 52 52 0 0 1 117 65"
            fill="none"
            stroke="currentColor"
            strokeWidth={10}
            strokeLinecap="round"
            className="text-muted/30"
          />
          {/* Progress */}
          <motion.path
            d="M 13 65 A 52 52 0 0 1 117 65"
            fill="none"
            stroke={color}
            strokeWidth={10}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute bottom-0 text-center">
          <span className="text-2xl font-bold tabular-nums" style={{ color }}>
            {clamped.toFixed(0)}
          </span>
          <span className="text-xs text-muted-foreground">/100</span>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

// ---- Stat Card ----
interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color?: string;
  sub?: string;
}

function StatCard({ label, value, icon: Icon, color = '#4F46E5', sub }: StatCardProps) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
        style={{ background: `${color}15` }}
      >
        <Icon className="h-4.5 w-4.5" style={{ color }} />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-lg font-bold tabular-nums mt-0.5">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

// ---- Trend Chart ----
interface TrendChartProps {
  data: { date: string; productivityScore: number; tasksCompleted: number; habitsCompleted: number }[];
}

export function TrendChart({ data }: TrendChartProps) {
  const formatted = data.map((d) => ({
    ...d,
    day: new Date(d.date).toLocaleDateString('en', { weekday: 'short' }),
  }));

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={formatted}>
        <defs>
          <linearGradient id="grad-prod" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.03)" />
        <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 10 }}
          labelStyle={{ fontSize: 12 }}
        />
        <Area
          type="monotone"
          dataKey="productivityScore"
          name="Score"
          stroke="#4F46E5"
          fill="url(#grad-prod)"
          strokeWidth={2}
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// ---- Insights Panel ----
const INSIGHT_ICONS: Record<string, React.ElementType> = {
  tasks: Target,
  habits: Flame,
  focus: Brain,
  goals: Trophy,
  productivity: TrendingUp,
  general: Lightbulb,
};

interface InsightsPanelProps {
  insights: { title: string; message: string; category: string; icon: string }[];
}

export function InsightsPanel({ insights }: InsightsPanelProps) {
  if (!insights.length) {
    return (
      <div className="flex flex-col items-center py-8 text-center text-muted-foreground">
        <Lightbulb className="mb-2 h-8 w-8 opacity-40" />
        <p className="text-sm">No insights yet — complete tasks and habits to unlock patterns.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {insights.map((insight, i) => {
        const Icon = INSIGHT_ICONS[insight.category] ?? Lightbulb;
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className="flex gap-3 rounded-xl border border-border bg-card p-4 shadow-sm"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-medium">{insight.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{insight.message}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

interface DailyTrendItem {
  date: string;
  productivityScore: number;
  tasksCompleted: number;
  habitsCompleted: number;
  focusHours: number;
  momentum: number;
}

// ---- Report Viewer ----
interface ReportViewerProps {
  report: {
    period: string;
    productivityScore: number;
    tasksCompleted: number;
    tasksMissed: number;
    habitsCompleted: number;
    habitsMissed: number;
    goalProgress: number;
    momentumScore: number;
    deepWorkHours: number;
    achievements: string[];
    improvements: string[];
    upcomingPriorities: string[];
    weeklyTrend: DailyTrendItem[];
  };
}

export function ReportViewer({ report }: ReportViewerProps) {
  return (
    <div className="space-y-6">
      {/* Header stats */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Productivity" value={`${report.productivityScore.toFixed(0)}%`} icon={TrendingUp} color="#4F46E5" />
        <StatCard label="Tasks Done" value={report.tasksCompleted} icon={Target} color="#10B981" sub={`${report.tasksMissed} missed`} />
        <StatCard label="Habits" value={report.habitsCompleted} icon={Flame} color="#F59E0B" sub={`${report.habitsMissed} missed`} />
        <StatCard label="Deep Work" value={`${report.deepWorkHours}h`} icon={Brain} color="#6366F1" />
      </div>

      {/* Trend */}
      {report.weeklyTrend.length > 0 && (
        <div>
          <p className="mb-3 text-sm font-medium">Productivity Trend</p>
          <TrendChart data={report.weeklyTrend} />
        </div>
      )}

      {/* Achievements & Improvements */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
            <Trophy className="h-4 w-4" /> Achievements
          </p>
          <ul className="space-y-1.5">
            {report.achievements.map((a, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground font-medium">
                <span className="mt-0.5 text-emerald-500">✓</span> {a}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-amber-600 dark:text-amber-500">
            <AlertCircle className="h-4 w-4" /> Improvements
          </p>
          <ul className="space-y-1.5">
            {report.improvements.map((imp, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground font-medium">
                <span className="mt-0.5 text-amber-500">→</span> {imp}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Upcoming priorities */}
      {report.upcomingPriorities.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium">Upcoming Priorities</p>
          <ul className="space-y-1">
            {report.upcomingPriorities.map((p, i) => (
              <li key={i} className="rounded-lg bg-secondary border border-border px-3 py-2 text-sm text-foreground">
                {i + 1}. {p}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ---- Full Analytics Dashboard ----
type TabKey = 'overview' | 'insights' | 'report';

export function AnalyticsDashboard() {
  const [tab, setTab] = React.useState<TabKey>('overview');
  const [insightType, setInsightType] = React.useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [reportPeriod, setReportPeriod] = React.useState<'weekly' | 'monthly'>('weekly');

  const { data: summary, isLoading: loadingSum } = useAnalyticsSummary();
  const { data: productivity } = useProductivityTrend();
  const { data: insights = [], isLoading: loadingIns } = useInsights(insightType);
  const { data: report, isLoading: loadingRep } = useReport(reportPeriod);
  const recalculate = useRecalculateAnalytics();

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'insights', label: 'AI Insights' },
    { key: 'report', label: 'Reports' },
  ];

  return (
    <div className="space-y-6">
      {/* Tab bar + recalculate */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                tab === t.key
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => recalculate.mutate()}
          disabled={recalculate.isPending}
          className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-60"
        >
          {recalculate.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCcw className="h-3.5 w-3.5" />
          )}
          Recalculate
        </button>
      </div>

      {/* Overview tab */}
      {tab === 'overview' && (
        <div className="space-y-6">
          {loadingSum ? (
            <div className="flex h-32 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : summary ? (
            <>
              {/* Top gauges */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <SectionCard className="flex items-center justify-center !p-5" index={0}>
                  <ProductivityGauge score={summary.productivityScore} label="Productivity" />
                </SectionCard>
                <SectionCard className="flex items-center justify-center !p-5" index={1}>
                  <ProductivityGauge score={summary.focusScore} label="Focus Score" />
                </SectionCard>
                <SectionCard className="flex items-center justify-center !p-5" index={2}>
                  <ProductivityGauge score={summary.habitConsistency} label="Habit Consistency" />
                </SectionCard>
                <SectionCard className="flex items-center justify-center !p-5" index={3}>
                  <ProductivityGauge score={summary.goalProgress} label="Goal Progress" />
                </SectionCard>
              </div>

              {/* Stat grid */}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Tasks Completed" value={summary.tasksCompleted} icon={Target} color="#10b981" />
                <StatCard label="Deep Work Hours" value={`${summary.deepWorkHours}h`} icon={Brain} color="#8b5cf6" />
                <StatCard label="Active Goals" value={summary.activeGoals} icon={TrendingUp} color="#6366f1" sub={`${summary.achievedGoals} achieved`} />
                <StatCard label="Best Streak" value={`${summary.currentStreak}d`} icon={Flame} color="#f59e0b" />
              </div>

              {/* Trend */}
              {productivity && (
                <SectionCard title="30-Day Productivity Trend" icon={BarChart3} index={4}>
                  <TrendChart data={productivity.trend} />
                </SectionCard>
              )}
            </>
          ) : (
            <p className="text-center text-muted-foreground">No data yet. Complete tasks to see analytics.</p>
          )}
        </div>
      )}

      {/* Insights tab */}
      {tab === 'insights' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            {(['daily', 'weekly', 'monthly'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setInsightType(t)}
                className={cn(
                  'rounded-full px-3 py-1 text-sm capitalize transition-colors',
                  insightType === t
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80',
                )}
              >
                {t}
              </button>
            ))}
          </div>
          <SectionCard title="AI Insights" icon={Lightbulb} index={0}>
            {loadingIns ? (
              <div className="flex h-24 items-center justify-center">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <InsightsPanel insights={insights} />
            )}
          </SectionCard>
        </div>
      )}

      {/* Report tab */}
      {tab === 'report' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            {(['weekly', 'monthly'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setReportPeriod(p)}
                className={cn(
                  'rounded-full px-3 py-1 text-sm capitalize transition-colors',
                  reportPeriod === p
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80',
                )}
              >
                {p}
              </button>
            ))}
          </div>
          <SectionCard title="Productivity Report" icon={BarChart3} index={0}>
            {loadingRep ? (
              <div className="flex h-24 items-center justify-center">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : report ? (
              <ReportViewer report={report} />
            ) : (
              <p className="text-center text-sm text-muted-foreground">No report data available.</p>
            )}
          </SectionCard>
        </div>
      )}
    </div>
  );
}
