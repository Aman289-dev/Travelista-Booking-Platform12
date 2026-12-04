import { before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { database, databaseState } from '@/server/db';

// One file per module of the app's server code (web/src/server/<module>.ts), named after it, with
// its tests in one describe named the same. This one checks what all of them rely on: the test
// database that the run_tests tool makes empty for every run and passes as DATABASE_URL.
describe('database', () => {
  before(database);

  test('reaches the test database', () => {
    assert.equal(databaseState(), 'up');
  });
});
