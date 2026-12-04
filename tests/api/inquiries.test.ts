import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { database } from '@/server/db';
import { Inquiry } from '@/server/models/Inquiry';
import { APP, call, unique } from '../support/app';

describe('inquiries', () => {
  const emails: string[] = [];
  const newEmail = () => {
    const email = `${unique('inquiry')}@example.com`;
    emails.push(email);
    return email;
  };
  const dateInDays = (days: number) => {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  };
  const booking = (email: string) => ({
    type: 'booking', hotelId: 'santorini', checkIn: dateInDays(2), checkOut: dateInDays(4),
    guests: 2, name: 'Traveler', email,
  });

  before(database);
  after(async () => { await Inquiry.deleteMany({ email: { $in: emails } }); });

  for (const type of ['booking', 'contact', 'newsletter'] as const) {
    test(`accepts and stores a ${type} inquiry`, async () => {
      const email = newEmail();
      const input = type === 'booking' ? booking(email) : type === 'contact'
        ? { type, name: 'Traveler', email, message: 'Please get in touch.' }
        : { type, email };
      const reply = await call('POST', '/api/inquiries', input);
      assert.equal(reply.status, 201);
      assert.deepEqual(reply.body, { success: true });
      const stored = await Inquiry.findOne({ email }).lean();
      assert.ok(stored);
      for (const [key, value] of Object.entries(input)) {
        assert.equal((stored as Record<string, unknown>)[key], value);
      }
    });
  }

  test('rejects invalid bookings without storing them', async () => {
    const email = newEmail();
    const base = booking(email);
    const invalid = [
      { ...base, hotelId: 'unknown' },
      { ...base, checkIn: dateInDays(-1) },
      { ...base, checkOut: base.checkIn },
      { ...base, checkOut: dateInDays(1) },
      { ...base, checkIn: '2026-02-30' },
      { ...base, guests: 0 },
      { ...base, guests: 1.5 },
      { ...base, name: '  ' },
      { ...base, email: 'not-an-email' },
      { ...base, hotelId: { $ne: null } },
      { ...base, extra: 'unexpected' },
    ];
    for (const input of invalid) {
      const reply = await call('POST', '/api/inquiries', input);
      assert.equal(reply.status, 400, JSON.stringify(input));
      assert.equal(typeof reply.body.error, 'string');
    }
    assert.equal(await Inquiry.countDocuments({ email }), 0);
  });

  test('rejects invalid contact, newsletter, and unknown types', async () => {
    for (const input of [
      { type: 'contact', name: 'Traveler', email: newEmail(), message: ' ' },
      { type: 'contact', email: newEmail(), message: 'Hello' },
      { type: 'newsletter', email: 'invalid' },
      { type: 'other', email: newEmail() },
    ]) {
      const reply = await call('POST', '/api/inquiries', input);
      assert.equal(reply.status, 400);
    }
  });

  test('rejects malformed and oversized request bodies', async () => {
    const malformed = await fetch(`${APP}/api/inquiries`, { method: 'POST', body: '{' });
    assert.equal(malformed.status, 400);
    const oversized = await call('POST', '/api/inquiries', { type: 'newsletter', email: 'x'.repeat(17000) });
    assert.equal(oversized.status, 413);
  });
});
