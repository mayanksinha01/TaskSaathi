'use client';

import * as React from 'react';

import { cn } from '@/lib/utils';

/**
 * Lightweight avatar (no external dependency). Renders an image when `src` is
 * provided and falls back to initials/children on error or when absent.
 */
interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  fallback: string;
}

const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, alt, fallback, ...props }, ref) => {
    const [errored, setErrored] = React.useState(false);
    const showImage = src && !errored;

    return (
      <div
        ref={ref}
        className={cn(
          'relative flex h-9 w-9 shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-primary to-accent text-xs font-semibold text-white',
          className,
        )}
        {...props}
      >
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt ?? fallback}
            className="h-full w-full object-cover"
            onError={() => setErrored(true)}
          />
        ) : (
          <span aria-label={alt ?? fallback}>{fallback}</span>
        )}
      </div>
    );
  },
);
Avatar.displayName = 'Avatar';

export { Avatar };
