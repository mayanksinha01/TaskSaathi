'use client';

import * as React from 'react';
import { AiBriefingHero } from '@/components/cards/ai-briefing-hero';
import { DailyQuoteCard } from '@/components/cards/daily-quote-card';
import { DeadlineRiskCard } from '@/components/cards/deadline-risk-card';
import { TodaysMission } from '@/components/cards/todays-mission';
import { WeeklyCalendarPreview } from '@/components/calendar/weekly-calendar-preview';
import { ProductivityAnalytics } from '@/components/dashboard/productivity-analytics';
import { RecentActivity } from '@/components/dashboard/recent-activity';
import { SmartTimeline } from '@/components/dashboard/smart-timeline';

import { RescueModeAlert } from '@/components/dashboard/rescue-mode-alert';
import { MomentumMeter } from '@/components/dashboard/momentum-meter';
import { AiFocusPanel } from '@/components/dashboard/ai-focus-panel';
import { PriorityDistribution } from '@/components/dashboard/priority-distribution';

import {
  usePriorities,
  useMomentumReport,
  useRecommendationsReport,
  useRecalculatePriorities,
} from '@/hooks/use-priorities';

import {
  RecentImportsWidget,
  RecentVoiceNotesWidget,
  OCRHistoryWidget,
  SuccessRateWidget,
} from '@/components/dashboard/intelligence-widgets';

/**
 * The AI Operating System Home — assembles live engines and widgets into a responsive
 * 3-column grid.
 */
export function DashboardGrid() {
  const { data: priorities = [] } = usePriorities();
  const { data: momentum } = useMomentumReport();
  const { data: recReport } = useRecommendationsReport();
  const recalculatePriorities = useRecalculatePriorities();

  React.useEffect(() => {
    recalculatePriorities.mutate();
  }, [recalculatePriorities]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {/* Rescue Mode Alert Banner */}
      {recReport?.rescueModeActive && (
        <div className="lg:col-span-3 animate-in fade-in slide-in-from-top-4 duration-300">
          <RescueModeAlert
            active={true}
            actions={recReport.rescueActions}
            onRecalculate={() => recalculatePriorities.mutate()}
            isRecalculating={recalculatePriorities.isPending}
          />
        </div>
      )}

      <div className="lg:col-span-3">
        <AiBriefingHero />
      </div>

      <div className="lg:col-span-2">
        <AiFocusPanel recommendations={recReport?.recommendations ?? []} index={1} />
      </div>
      
      <MomentumMeter
        momentumScore={momentum?.momentumScore ?? 0}
        productivityScore={momentum?.productivityScore ?? 0}
        streak={momentum?.streak ?? 0}
        index={2}
      />

      <TodaysMission index={3} />
      <SmartTimeline index={4} />
      <DeadlineRiskCard index={5} />

      <div className="lg:col-span-2">
        <ProductivityAnalytics index={6} />
      </div>
      <RecentActivity index={7} />

      <RecentImportsWidget index={8} />
      <RecentVoiceNotesWidget index={9} />
      <SuccessRateWidget index={10} />
      <OCRHistoryWidget index={11} />

      <div className="lg:col-span-2">
        <PriorityDistribution tasks={priorities} index={12} />
      </div>
      
      <div className="lg:col-span-2">
        <WeeklyCalendarPreview index={13} />
      </div>
      <DailyQuoteCard index={14} />
    </div>
  );
}
