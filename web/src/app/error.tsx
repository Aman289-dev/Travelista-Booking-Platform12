'use client';

import { Button } from '@/components/ui';

/**
 * What a route shows when rendering it throws. A Client Component, as every
 * error boundary is. Copy it into a route's folder to give that route its own;
 * the nearest one wins.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 p-8">
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      {/* The digest names the server's log entry; never show the error itself. */}
      <p className="text-sm text-muted-foreground">
        {error.digest ? `Reference: ${error.digest}` : 'Please try again.'}
      </p>
      <div>
        <Button onClick={reset}>Try again</Button>
      </div>
    </div>
  );
}
