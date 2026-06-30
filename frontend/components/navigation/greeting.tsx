'use client';

import * as React from 'react';

import { currentUser, getGreeting } from '@/mock/user';

/** Live greeting + clock shown in the top navigation. */
export function Greeting() {
  const [now, setNow] = React.useState<Date | null>(null);

  React.useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const greeting = now ? getGreeting(now) : 'Welcome';
  const time = now
    ? now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
    : '--:--';
  const date = now
    ? now.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })
    : '';

  return (
    <div className="min-w-0">
      <h1 className="truncate text-base font-semibold leading-tight tracking-tight sm:text-lg">
        {greeting}, {currentUser.firstName} <span aria-hidden>👋</span>
      </h1>
      <p className="truncate text-xs text-muted-foreground">
        {date}
        {date && ' · '}
        <span suppressHydrationWarning>{time}</span>
      </p>
    </div>
  );
}
