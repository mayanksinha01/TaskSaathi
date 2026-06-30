'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import {
  Sparkles,
  ArrowRight,
  Brain,
  Sliders,
  CheckCircle,
  FileText,
  Mic,
  CalendarDays,
  Target,
  Flame,
  BarChart,
  TrendingUp,
  Cpu,
  Play
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/layout/theme-toggle';

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  const [activePreview, setActivePreview] = React.useState<'dashboard' | 'planner' | 'analytics' | 'calendar' | 'goals'>('dashboard');

  React.useEffect(() => {
    if (isAuthenticated) {
      router.replace('/home');
    }
  }, [isAuthenticated, router]);

  // Smooth scroll handler
  const handleScroll = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const trustBadges = [
    { label: 'AI Planner', icon: Brain },
    { label: 'OCR Import', icon: FileText },
    { label: 'Voice Notes', icon: Mic },
    { label: 'Analytics', icon: BarChart },
    { label: 'Goal Tracker', icon: Target },
    { label: 'Habit Cues', icon: Flame },
    { label: 'Priority Engine', icon: Sliders },
    { label: 'Calendar Sync', icon: CalendarDays },
  ];

  const features = [
    {
      title: 'Smart Planner',
      desc: 'Automatically chunks massive assignments into daily subtask intervals tailored to your energy levels.',
      icon: Sliders,
      color: 'text-primary bg-primary/10 border-primary/20',
    },
    {
      title: 'OCR Import',
      desc: 'Scan study documents, screenshots, and assignment PDFs to immediately extract tasks, subtasks, and deadlines.',
      icon: FileText,
      color: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    },
    {
      title: 'Voice Capture',
      desc: 'Record voice thoughts, instructions, or meeting recordings and watch the AI transcribe and schedule tasks.',
      icon: Mic,
      color: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
    },
    {
      title: 'AI Assistant',
      desc: 'Interactive chat agent with context memory that lets you schedule tasks and review workload via prompt.',
      icon: Brain,
      color: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    },
    {
      title: 'Priority Prediction',
      desc: 'Real-time risk scoring, momentum multipliers, and automatic prioritizer that flags potential bottlenecks.',
      icon: TrendingUp,
      color: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
    },
    {
      title: 'Calendar Scheduling',
      desc: 'Interactive day/week timelines supporting drag-and-drop rescheduling and smart collision avoidance.',
      icon: CalendarDays,
      color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    },
  ];

  const workflowSteps = [
    {
      num: '01',
      title: 'Capture Everything',
      desc: 'Type tasks, import screenshots, capture voice notes, or sync your calendar in seconds.',
    },
    {
      num: '02',
      title: 'Understand Priorities',
      desc: 'TaskSaathi identifies deadlines, workload, and what deserves your attention first.',
    },
    {
      num: '03',
      title: 'Plan Your Day',
      desc: 'TaskSaathi fits your work into the best hours of the day while protecting focus time.',
    },
    {
      num: '04',
      title: 'Stay in Motion',
      desc: 'A calm, adaptive workspace helps you keep momentum without losing sight of the bigger picture.',
    },
  ];

  const faqs = [
    {
      q: 'Does TaskSaathi sync with my existing calendars?',
      a: 'Yes. TaskSaathi works with your calendar so your plan stays realistic and aligned with the events already on your schedule.',
    },
    {
      q: 'How does the capture experience work?',
      a: 'You can add tasks manually, import files, or record notes and TaskSaathi turns them into a structured plan you can act on.',
    },
    {
      q: 'What makes TaskSaathi different from a regular planner?',
      a: 'TaskSaathi helps you prioritize intelligently, adapt to changes, and protect your focus with a plan that keeps evolving with your day.',
    },
    {
      q: 'Is my data secure?',
      a: 'Absolutely. All analytics logs, user settings, documents, and transcripts are securely stored and encrypted, adhering to the highest standards of user privacy.',
    },
  ];

  return (
    <div className="min-h-screen overflow-hidden bg-[radial-gradient(120%_100%_at_50%_0%,rgba(99,102,241,0.14),transparent_60%)] text-foreground scroll-smooth selection:bg-primary selection:text-primary-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[900px] bg-[radial-gradient(100%_100%_at_50%_0%,hsl(var(--primary)/0.18),transparent_60%),radial-gradient(40%_40%_at_80%_10%,hsl(var(--accent)/0.12),transparent_60%)]"
      />

      <nav className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground">
              <Sparkles className="h-5 w-5 text-primary" />
              <span>TaskSaathi</span>
            </Link>
            <div className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
              <button onClick={() => handleScroll('features')} className="transition-colors hover:text-foreground">
                Features
              </button>
              <button onClick={() => handleScroll('how-it-works')} className="transition-colors hover:text-foreground">
                How It Works
              </button>
              <button onClick={() => handleScroll('why-tasksaathi')} className="transition-colors hover:text-foreground">
                About
              </button>
              <button onClick={() => handleScroll('faq')} className="transition-colors hover:text-foreground">
                FAQs
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="rounded-xl px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto max-w-5xl px-4 pb-16 pt-20 text-center sm:px-6 lg:px-8 lg:pt-24">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary">
          <Cpu className="h-3.5 w-3.5" /> Calm planning for focused work
        </span>

        <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-semibold tracking-tight text-foreground sm:text-6xl lg:text-7xl">
          Your AI Productivity Companion
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
          Plan Smarter. Focus Better. Finish Earlier.
        </p>

        <p className="mx-auto mt-4 max-w-3xl text-base text-muted-foreground sm:text-lg">
          TaskSaathi intelligently organizes your work, predicts deadlines, schedules your day, and helps you focus on what matters most.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/signup"
            className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/20 transition-opacity hover:opacity-90"
          >
            Get Started Free <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            onClick={() => handleScroll('preview')}
            className="flex items-center gap-2 rounded-xl border border-border bg-card/70 px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-card"
          >
            <Play className="h-4 w-4 text-primary fill-primary" /> Watch Demo
          </button>
        </div>
      </section>

      {/* Trusted/Features Badges Section */}
      <section className="border-y border-border/80 bg-card/50 py-10">
        <div className="container mx-auto px-4 text-center space-y-6">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
            Powered by our core intelligence engines
          </p>
          <div className="flex flex-wrap justify-center gap-4 max-w-4xl mx-auto">
            {trustBadges.map((badge, idx) => {
              const Icon = badge.icon;
              return (
                <div
                  key={idx}
                  className="flex items-center gap-2 rounded-xl border border-border bg-card/30 px-4 py-2 text-xs font-semibold"
                >
                  <Icon className="h-3.5 w-3.5 text-primary" />
                  <span>{badge.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section id="features" className="container mx-auto px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Core Intelligence Modules</h2>
          <p className="text-sm text-muted-foreground">
            A comprehensive stack of tools helping you focus on deep execution instead of organization admin.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="group relative overflow-hidden rounded-2xl border border-border/80 bg-card/70 p-6 space-y-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-sm"
              >
                <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl border', feat.color)}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold group-hover:text-primary transition-colors">{feat.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it Works Workflow Section */}
      <section id="how-it-works" className="border-t border-border/80 bg-card/40 py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl font-bold tracking-tight">The 4-Step Productivity Loop</h2>
            <p className="text-sm text-muted-foreground">
              TaskSaathi simplifies your cognitive load. Let the scheduler handle planning while you focus on finishing.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto relative">
            {workflowSteps.map((step, idx) => (
              <div key={idx} className="space-y-3 relative">
                <span className="text-4xl font-extrabold text-primary/10 tracking-tight block">
                  {step.num}
                </span>
                <h3 className="text-base font-bold text-white">{step.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard Preview Section */}
      <section id="preview" className="container mx-auto px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-3xl font-bold tracking-tight">Interactive Workspace Preview</h2>
          <p className="text-sm text-muted-foreground">
            A peak into the responsive dark-first productivity panels designed for fluid focus.
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-6">
          {/* Tabs header */}
          <div className="flex flex-wrap gap-2 justify-center border-b border-border pb-3">
            {[
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'planner', label: 'Scheduler' },
              { id: 'analytics', label: 'Analytics' },
              { id: 'calendar', label: 'Calendar' },
              { id: 'goals', label: 'Goals & Habits' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActivePreview(tab.id as 'dashboard' | 'planner' | 'analytics' | 'calendar' | 'goals')}
                className={cn(
                  'rounded-xl px-3.5 py-2 text-xs font-semibold border transition-colors',
                  activePreview === tab.id
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-card/40 hover:bg-card'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content visual mockup */}
          <div className="rounded-2xl border border-border bg-card/60 p-6 shadow-2xl backdrop-blur min-h-[300px] flex flex-col justify-between">
            {activePreview === 'dashboard' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-bold">TaskSaathi Workspace Dashboard</h4>
                  <span className="rounded bg-primary/20 text-primary px-2 py-0.5 text-2xs font-bold border border-primary/30">Active</span>
                </div>
                <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
                  {[
                    { label: 'Momentum Score', val: '88%' },
                    { label: 'Completion Rate', val: '94%' },
                    { label: 'Tasks Done', val: '24' },
                    { label: 'Deep Focus Time', val: '12h' },
                  ].map((stat, i) => (
                    <div key={i} className="rounded-xl border border-border bg-background p-3 text-center">
                      <p className="text-2xs text-muted-foreground font-semibold">{stat.label}</p>
                      <p className="text-lg font-bold text-white mt-1">{stat.val}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activePreview === 'planner' && (
              <div className="space-y-4">
                <h4 className="text-sm font-bold">Adaptive AI Planner Timeline</h4>
                <div className="space-y-2">
                  {[
                    { time: '09:00 - 10:30', name: 'Refactor Auth middleware client', cat: 'Developer' },
                    { time: '11:00 - 12:00', name: 'Exercise & Core Workouts', cat: 'Fitness' },
                    { time: '14:00 - 15:30', name: 'Weekly team sync & roadmap overview', cat: 'Productivity' },
                  ].map((item, i) => (
                    <div key={i} className="flex gap-4 p-2.5 rounded-xl border border-border bg-background items-center">
                      <span className="text-2xs text-primary font-bold w-24 shrink-0">{item.time}</span>
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-white">{item.name}</p>
                        <p className="text-2xs text-muted-foreground">{item.cat}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activePreview === 'analytics' && (
              <div className="space-y-4">
                <h4 className="text-sm font-bold">Productivity Metrics Snapshots</h4>
                <div className="h-32 border-b border-border flex items-end justify-between px-6 pt-2">
                  {[60, 90, 40, 100, 75, 90, 85].map((v, i) => (
                    <div key={i} className="flex flex-col items-center gap-1.5 w-8">
                      <div className="h-24 w-3 bg-muted rounded-full overflow-hidden flex items-end">
                        <div className="bg-primary w-full" style={{ height: `${v}%` }} />
                      </div>
                      <span className="text-2xs text-muted-foreground">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activePreview === 'calendar' && (
              <div className="space-y-4">
                <h4 className="text-sm font-bold">Interactive Day Calendar</h4>
                <div className="rounded-xl border border-border bg-background p-4 flex gap-4 text-xs">
                  <div className="space-y-4 border-r border-border pr-4 shrink-0">
                    <p className="text-primary font-bold">Today</p>
                    <p>Tomorrow</p>
                    <p>Friday</p>
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="rounded-lg border border-primary/20 bg-primary/5 p-2 flex items-center justify-between">
                      <span>Sync study hours event</span>
                      <span className="text-2xs text-primary">10:00 - 12:00</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activePreview === 'goals' && (
              <div className="space-y-4">
                <h4 className="text-sm font-bold">Habits & Goal Metrics</h4>
                <div className="grid gap-3 grid-cols-2">
                  <div className="rounded-xl border border-border bg-background p-3.5 space-y-2">
                    <p className="text-2xs font-semibold text-muted-foreground">Maintained Habits</p>
                    <div className="flex justify-between items-center text-xs">
                      <span>Clean code daily</span>
                      <span className="text-orange-500 font-bold">🔥 6d streak</span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-border bg-background p-3.5 space-y-2">
                    <p className="text-2xs font-semibold text-muted-foreground">Active Goals</p>
                    <div className="space-y-1">
                      <div className="flex justify-between text-2xs">
                        <span>Launch TaskSaathi</span>
                        <span>80%</span>
                      </div>
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: '80%' }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <Link
              href="/signup"
              className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline self-end"
            >
              Sign up to access workspace <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Why TaskSaathi Benefits Section */}
      <section id="why-tasksaathi" className="border-t border-border bg-card/20 py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl font-bold tracking-tight">Built for Fluid Performance</h2>
            <p className="text-sm text-muted-foreground">
              Why busy teams and individuals choose TaskSaathi over scattered reminders and rigid planners.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
            {[
              {
                title: 'Adaptive scheduling strategy',
                desc: 'If tasks slip, the system dynamically pushes calendar items forward so deadlines are respected.',
                icon: Sliders,
              },
              {
                title: 'Smart workload balances',
                desc: 'Estimates task complexity and suggests optimal focus blocks during your peak cognitive periods.',
                icon: Brain,
              },
              {
                title: 'Automatic prioritization',
                desc: 'Heuristics identify deadline risks, streak indexes, and suggest focus options automatically.',
                icon: CheckCircle,
              },
            ].map((benefit, i) => {
              const Icon = benefit.icon;
              return (
                <div key={i} className="flex gap-4 rounded-xl border border-border bg-card/30 p-5 items-start">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary border border-primary/20">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-white">{benefit.title}</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">{benefit.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-12 max-w-3xl">
        <h2 className="text-3xl font-bold tracking-tight text-center">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="rounded-2xl border border-border bg-card/30 p-5 space-y-2">
              <h4 className="text-sm font-bold text-white">{faq.q}</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="border-t border-border bg-gradient-to-b from-transparent to-primary/5 py-24 text-center space-y-6">
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">Ready to become more productive?</h2>
        <p className="max-w-md mx-auto text-sm text-muted-foreground text-balance">
          Stop checking reminders. Let TaskSaathi organize, prioritize, and plan your week with clarity.
        </p>
        <Link
          href="/signup"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity shadow-lg"
        >
          Create Free Account <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-[#0a0f1e]/80 py-8 text-center text-xs text-muted-foreground">
        <p>© 2026 TaskSaathi. All rights reserved.</p>
      </footer>
    </div>
  );
}
