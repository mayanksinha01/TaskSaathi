/** Small pure formatting helpers shared across the UI. */

/** Format a date as a short, locale-aware string. */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

/** Clamp a number into the inclusive [min, max] range. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Formats a date relative to now (e.g., "5m ago", "2 hours ago"). */
export function formatDistanceToNow(date: Date | string, options?: { addSuffix?: boolean }): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  
  if (isNaN(diffMs)) return 'unknown';

  const diffSecs = Math.round(diffMs / 1000);
  const diffMins = Math.round(diffSecs / 60);
  const diffHours = Math.round(diffMins / 60);
  const diffDays = Math.round(diffHours / 24);

  const suffix = options?.addSuffix ? ' ago' : '';

  if (diffSecs < 60) {
    return 'just now';
  } else if (diffMins < 60) {
    return `${diffMins}m${suffix}`;
  } else if (diffHours < 24) {
    return `${diffHours}h${suffix}`;
  } else {
    return `${diffDays}d${suffix}`;
  }
}
