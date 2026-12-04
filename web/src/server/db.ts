import 'server-only';
import mongoose from 'mongoose';

export type DatabaseState = 'up' | 'down';

export function databaseState(): DatabaseState {
  return mongoose.connection.readyState === mongoose.ConnectionStates.connected ? 'up' : 'down';
}

const RETRY_MS = 5000;
const WAIT_MS = 10_000;

// One connection for the whole process, kept on globalThis: in development Next
// runs this module again on every hot reload, and each run would otherwise open
// another connection.
const shared = globalThis as typeof globalThis & { databaseConnecting?: Promise<void> };

// Connects from DATABASE_URL, which the platform passes when it starts the app,
// and keeps retrying while the database is unreachable instead of crashing.
// Every call shares the first one's attempt; the server starts it as it starts
// (src/instrumentation.ts). Never log the URL itself: it holds the password.
export function connectDatabase(): Promise<void> {
  shared.databaseConnecting ??= connect();
  return shared.databaseConnecting;
}

/**
 * The database, connected: `await database()` first in every function in
 * web/src/server/ that uses a model, and `before(database)` in tests of them.
 * It also works where the server has not started one (a page rendered while
 * building, a test), and throws when the database does not answer within
 * 10 seconds, so a request fails instead of hanging.
 */
export async function database(): Promise<void> {
  let timer: NodeJS.Timeout | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`the database did not answer within ${WAIT_MS / 1000}s`)),
      WAIT_MS,
    );
  });
  try {
    await Promise.race([connectDatabase(), late]);
  } finally {
    clearTimeout(timer);
  }
  if (databaseState() !== 'up') {
    throw new Error('the database is not connected: DATABASE_URL is not set');
  }
}

async function connect(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('DATABASE_URL is not set: the platform passes it when it starts the app');
    return;
  }
  for (;;) {
    try {
      await mongoose.connect(url, { serverSelectionTimeoutMS: RETRY_MS });
      console.log('Database connected');
      return;
    } catch (err) {
      console.error(`Database unreachable, retrying in ${RETRY_MS / 1000}s: ${(err as Error).name}`);
      // Unref'd: a build or a test run may end while the database is away.
      await new Promise((resolve) => setTimeout(resolve, RETRY_MS).unref());
    }
  }
}
