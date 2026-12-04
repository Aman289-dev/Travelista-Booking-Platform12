import { connectDatabase, databaseState } from '@/server/db';

// The platform uses this to tell whether the app and its database are up. Keep
// it: 503 while the database is unreachable, 200 once it is connected.
export function GET() {
  // The connection starts with the server (src/instrumentation.ts); this makes
  // sure of it, and returns at once while it is under way.
  void connectDatabase();
  const db = databaseState();
  return Response.json(
    { status: db === 'up' ? 'ok' : 'degraded', db },
    { status: db === 'up' ? 200 : 503 },
  );
}
