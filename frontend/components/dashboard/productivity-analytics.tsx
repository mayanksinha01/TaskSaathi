'use client';

import * as React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';

import { SectionCard } from '@/components/common/section-card';
import { analyticsSummary, weeklyAnalytics } from '@/mock/analytics';
import { cn } from '@/lib/utils';

const COLORS = {
  blue: '#3b82f6',
  purple: '#8b5cf6',
  emerald: '#10b981',
  amber: '#f59e0b',
};

type TabKey = 'productivity' | 'focus' | 'tasks' | 'momentum';

const tabs: { key: TabKey; label: string }[] = [
  { key: 'productivity', label: 'Productivity' },
  { key: 'focus', label: 'Focus Hours' },
  { key: 'tasks', label: 'Task Completion' },
  { key: 'momentum', label: 'Momentum' },
];

interface TooltipEntry {
  dataKey?: string | number;
  name?: string | number;
  value?: string | number;
  color?: string;
  fill?: string;
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-popover/95 px-3 py-2 text-xs shadow-md backdrop-blur">
      <p className="mb-1 font-medium text-foreground">{label}</p>
      {payload.map((p) => (
        <p key={String(p.dataKey)} className="text-muted-foreground">
          <span className="font-medium" style={{ color: p.color ?? p.fill }}>
            {p.name}:
          </span>{' '}
          {p.value}
        </p>
      ))}
    </div>
  );
}

const axisProps = {
  stroke: 'hsl(215 16% 47%)',
  fontSize: 11,
  tickLine: false,
  axisLine: false,
} as const;

function Stat({ label, value, delta }: { label: string; value: string; delta: number }) {
  const positive = delta >= 0;
  return (
    <div className="rounded-xl border border-border/60 bg-background/40 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-lg font-semibold">{value}</p>
      <p className={cn('text-xs font-medium', positive ? 'text-emerald-500' : 'text-red-500')}>
        {positive ? '▲' : '▼'} {Math.abs(delta)}% vs last week
      </p>
    </div>
  );
}

/** Section 7 — Recharts productivity analytics with switchable views. */
export function ProductivityAnalytics({ index }: { index?: number }) {
  const [tab, setTab] = React.useState<TabKey>('productivity');

  return (
    <SectionCard
      index={index}
      title="Productivity Analytics"
      icon={BarChart3}
      action={
        <div className="flex flex-wrap gap-1 rounded-lg bg-muted/50 p-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                tab === t.key ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Productivity" value={`${analyticsSummary.weeklyProductivity}%`} delta={analyticsSummary.productivityDelta} />
        <Stat label="Focus Hours" value={`${analyticsSummary.totalFocusHours}h`} delta={analyticsSummary.focusHoursDelta} />
        <Stat label="Completion" value={`${analyticsSummary.completionRate}%`} delta={analyticsSummary.completionDelta} />
        <Stat label="Momentum" value={`${analyticsSummary.momentum}`} delta={analyticsSummary.momentumDelta} />
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {tab === 'productivity' ? (
            <AreaChart data={weeklyAnalytics} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="gradProd" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.blue} stopOpacity={0.4} />
                  <stop offset="100%" stopColor={COLORS.blue} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(215 16% 47% / 0.15)" vertical={false} />
              <XAxis dataKey="day" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip content={<ChartTooltip />} />
              <Area
                type="monotone"
                name="Productivity"
                dataKey="productivity"
                stroke={COLORS.blue}
                strokeWidth={2.5}
                fill="url(#gradProd)"
              />
            </AreaChart>
          ) : tab === 'focus' ? (
            <BarChart data={weeklyAnalytics} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(215 16% 47% / 0.15)" vertical={false} />
              <XAxis dataKey="day" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'hsl(215 16% 47% / 0.08)' }} />
              <Bar name="Focus hours" dataKey="focusHours" fill={COLORS.purple} radius={[6, 6, 0, 0]} />
            </BarChart>
          ) : tab === 'tasks' ? (
            <BarChart data={weeklyAnalytics} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(215 16% 47% / 0.15)" vertical={false} />
              <XAxis dataKey="day" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'hsl(215 16% 47% / 0.08)' }} />
              <Bar name="Planned" dataKey="planned" fill="hsl(215 16% 47% / 0.4)" radius={[6, 6, 0, 0]} />
              <Bar name="Completed" dataKey="completed" fill={COLORS.emerald} radius={[6, 6, 0, 0]} />
            </BarChart>
          ) : (
            <LineChart data={weeklyAnalytics} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(215 16% 47% / 0.15)" vertical={false} />
              <XAxis dataKey="day" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip content={<ChartTooltip />} />
              <Line
                type="monotone"
                name="Momentum"
                dataKey="momentum"
                stroke={COLORS.amber}
                strokeWidth={2.5}
                dot={{ r: 3, fill: COLORS.amber }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </SectionCard>
  );
}
