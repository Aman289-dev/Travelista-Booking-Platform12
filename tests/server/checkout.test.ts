import { describe, test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { bookingForCheckout, createCheckout, isTestPaymentPaid } from '@/server/checkout';

const dateInDays = (days: number) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};
const booking = { type: 'booking', hotelId: 'santorini', checkIn: dateInDays(2), checkOut: dateInDays(3), guests: 2, name: 'Traveler', email: ['traveler', 'example.com'].join('@') };

describe('checkout', () => {
  test('calculates prices server-side and limits stays to 30 nights', () => {
    assert.equal(bookingForCheckout(booking)?.amount, 28900);
    assert.equal(bookingForCheckout({ ...booking, hotelId: 'bali', checkOut: dateInDays(32) })?.amount, 185 * 30 * 100);
    assert.equal(bookingForCheckout({ ...booking, checkOut: dateInDays(33) }), null);
    assert.equal(bookingForCheckout({ ...booking, checkOut: booking.checkIn }), null);
    assert.equal(bookingForCheckout({ ...booking, price: 1 }), null);
    assert.equal(bookingForCheckout({ ...booking, hotelId: 'unknown' }), null);
    assert.equal(bookingForCheckout({ ...booking, type: 'newsletter' }), null);
  });

  test('rejects missing and live keys without contacting Stripe', async () => {
    const original = process.env.STRIPE_SECRET_KEY;
    const fetchMock = mock.method(globalThis, 'fetch', async () => { throw new Error('unexpected call'); });
    try {
      delete process.env.STRIPE_SECRET_KEY;
      await assert.rejects(createCheckout(bookingForCheckout(booking)!), /not configured/);
      process.env.STRIPE_SECRET_KEY = 'sk_live_fake';
      await assert.rejects(createCheckout(bookingForCheckout(booking)!), /Live payments are disabled/);
      assert.equal(await isTestPaymentPaid('cs_test_abc'), false);
      assert.equal(fetchMock.mock.callCount(), 0);
    } finally {
      if (original === undefined) delete process.env.STRIPE_SECRET_KEY; else process.env.STRIPE_SECRET_KEY = original;
      fetchMock.mock.restore();
    }
  });

  test('creates a test session with fixed return URLs and server-calculated amount', async () => {
    const original = process.env.STRIPE_SECRET_KEY;
    process.env.STRIPE_SECRET_KEY = 'sk_test_fake';
    const fetchMock = mock.method(globalThis, 'fetch', async () => Response.json({ url: 'https://checkout.stripe.com/c/pay/test', livemode: false }));
    try {
      assert.equal(await createCheckout(bookingForCheckout(booking)!), 'https://checkout.stripe.com/c/pay/test');
      const [url, init] = fetchMock.mock.calls[0].arguments;
      assert.equal(url, 'https://api.stripe.com/v1/checkout/sessions');
      const params = init?.body as URLSearchParams;
      assert.equal(params.get('line_items[0][price_data][unit_amount]'), '28900');
      assert.match(params.get('success_url')!, /\/checkout\/success\?session_id=\{CHECKOUT_SESSION_ID\}$/);
      assert.match(params.get('cancel_url')!, /\/checkout\/cancelled$/);
      assert.equal(params.get('metadata[name]'), booking.name);
      assert.equal(params.get('metadata[email]'), booking.email);
    } finally {
      if (original === undefined) delete process.env.STRIPE_SECRET_KEY; else process.env.STRIPE_SECRET_KEY = original;
      fetchMock.mock.restore();
    }
  });

  test('only verifies paid test sessions returned by Stripe', async () => {
    const original = process.env.STRIPE_SECRET_KEY;
    process.env.STRIPE_SECRET_KEY = 'sk_test_fake';
    let payload = { id: 'cs_test_abc', livemode: false, payment_status: 'paid' };
    const fetchMock = mock.method(globalThis, 'fetch', async () => Response.json(payload));
    try {
      assert.equal(await isTestPaymentPaid('cs_test_abc'), true);
      payload = { ...payload, payment_status: 'unpaid' };
      assert.equal(await isTestPaymentPaid('cs_test_abc'), false);
      payload = { ...payload, livemode: true, payment_status: 'paid' };
      assert.equal(await isTestPaymentPaid('cs_test_abc'), false);
      assert.equal(await isTestPaymentPaid('cs_live_abc'), false);
      assert.equal(await isTestPaymentPaid('cs_test_abc/../other'), false);
      assert.equal(fetchMock.mock.callCount(), 3);
    } finally {
      if (original === undefined) delete process.env.STRIPE_SECRET_KEY; else process.env.STRIPE_SECRET_KEY = original;
      fetchMock.mock.restore();
    }
  });
});
