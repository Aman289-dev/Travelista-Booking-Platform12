'use client';

/**
 * The last resort, for an error the root layout itself throws. It replaces the
 * layout, so it brings its own <html> and <body>, and it imports nothing the
 * layout provides (not even the stylesheet).
 */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: 'system-ui, sans-serif',
          display: 'flex',
          minHeight: '100vh',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Something went wrong</h1>
          {error.digest ? <p>Reference: {error.digest}</p> : null}
        </div>
      </body>
    </html>
  );
}
