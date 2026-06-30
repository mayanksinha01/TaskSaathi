/** Mock current user + greeting helpers. */

export interface MockUser {
  id: string;
  name: string;
  firstName: string;
  email: string;
  role: string;
  avatarUrl?: string;
  initials: string;
}

export const currentUser: MockUser = {
  id: 'usr_001',
  name: 'Mayank Sinha',
  firstName: 'Mayank',
  email: 'mayank@prodigy.ai',
  role: 'Computer Science Student',
  avatarUrl: undefined, // falls back to initials
  initials: 'MS',
};

/** Return a time-of-day greeting (Morning / Afternoon / Evening). */
export function getGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}
