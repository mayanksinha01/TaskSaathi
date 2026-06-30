import type { Metadata } from 'next';

import { DashboardGrid } from '@/components/dashboard/dashboard-grid';

export const metadata: Metadata = {
  title: 'AI Home',
  description: 'Your AI operating system — today’s plan, risks, focus, and insights.',
};

export default function HomePage() {
  return <DashboardGrid />;
}
