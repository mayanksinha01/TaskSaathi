import {
  BarChart3,
  CalendarDays,
  CheckSquare,
  Flame,
  LayoutGrid,
  type LucideIcon,
  MessageSquare,
  Settings,
  Sparkles,
  Target,
  User,
  Brain,
  Link2,
  Zap,
  Users,
  MessageCircle,
  Activity,
} from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Whether the feature is built (Phase 2 ships AI Home only). */
  ready?: boolean;
  /** Optional grouping label shown above this item */
  group?: string;
}

export const navItems: NavItem[] = [
  { label: 'AI Home', href: '/home', icon: Sparkles, ready: true },
  { label: 'Planner', href: '/planner', icon: LayoutGrid, ready: true },
  { label: 'Tasks', href: '/tasks', icon: CheckSquare, ready: true },
  { label: 'Calendar', href: '/calendar', icon: CalendarDays, ready: true },
  { label: 'OCR & Voice', href: '/intelligence', icon: Brain, ready: true },
  { label: 'Integrations', href: '/integrations', icon: Link2, ready: true },
  { label: 'Automations', href: '/automations', icon: Zap, ready: true },
  { label: 'AI Assistant', href: '/assistant', icon: MessageSquare, ready: true },
  { label: 'Analytics', href: '/analytics', icon: BarChart3, ready: true },
  { label: 'Goals', href: '/goals', icon: Target, ready: true },
  { label: 'Habits', href: '/habits', icon: Flame, ready: true },
  // Phase 10
  { label: 'Workspace', href: '/workspace', icon: Users, ready: true, group: 'Team' },
  { label: 'Team Chat', href: '/chat', icon: MessageCircle, ready: true },
  { label: 'Activity', href: '/activity', icon: Activity, ready: true },
  { label: 'Settings', href: '/settings', icon: Settings, ready: true },
  { label: 'Profile', href: '/profile', icon: User, ready: true },
];

