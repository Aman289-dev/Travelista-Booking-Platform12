// Runs once when the server starts: connect to the database then, not on the
// first request. Keep it as it is.
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { connectDatabase } = await import('./server/db');
    void connectDatabase();
  }
}
