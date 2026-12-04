import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { APP, call } from '../support/app';

const dateInDays = (days: number) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

describe('checkout', () => {
  test('rejects invalid booking fields, excessive stays, and client prices', async () => {
    const booking = { type: 'booking', hotelId: 'santorini', checkIn: dateInDays(2), checkOut: dateInDays(3), guests: 2, name: 'Traveler', email: ['traveler', 'example.com'].join('@') };
    for (const input of [
      { ...booking, checkOut: dateInDays(33) },
      { ...booking, price: 1 },
      { ...booking, guests: 0 },
      { ...booking, hotelId: 'unknown' },
      { ...booking, checkIn: dateInDays(-1) },
      { type: 'newsletter', email: booking.email },
    ]) {
      assert.equal((await call('POST', '/api/checkout', input)).status, 400);
    }
  });

  test('rejects malformed and oversized request bodies', async () => {
    assert.equal((await fetch(`${APP}/api/checkout`, { method: 'POST', body: '{' })).status, 400);
    assert.equal((await call('POST', '/api/checkout', { name: 'x'.repeat(17000) })).status, 413);
  });
});
