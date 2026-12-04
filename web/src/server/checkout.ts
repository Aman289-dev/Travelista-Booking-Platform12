import 'server-only';
import { HOTEL_PRICES } from '@/lib/hotels';
import { siteUrl } from '@/lib/site';
import { inquirySchema } from '@/server/inquiries';

const STRIPE_SESSIONS = 'https://api.stripe.com/v1/checkout/sessions';

function testKey(): string {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('Test checkout is unavailable: STRIPE_SECRET_KEY is not configured.');
  if (!key.startsWith('sk_test_')) throw new Error('Test checkout requires a Stripe test secret key. Live payments are disabled.');
  return key;
}

export function bookingForCheckout(input: unknown) {
  const parsed = inquirySchema.safeParse(input);
  if (!parsed.success || parsed.data.type !== 'booking') return null;
  const booking = parsed.data;
  const nights = (Date.parse(booking.checkOut) - Date.parse(booking.checkIn)) / 86_400_000;
  if (!Number.isInteger(nights) || nights < 1 || nights > 30) return null;
  return { booking, nights, amount: HOTEL_PRICES[booking.hotelId] * nights * 100 };
}

export async function createCheckout(input: NonNullable<ReturnType<typeof bookingForCheckout>>): Promise<string> {
  const key = testKey();
  const { booking, nights, amount } = input;
  const base = siteUrl().replace(/\/$/, '');
  const params = new URLSearchParams({
    mode: 'payment',
    success_url: `${base}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/checkout/cancelled`,
    customer_email: booking.email,
    'line_items[0][price_data][currency]': 'usd',
    'line_items[0][price_data][unit_amount]': String(amount),
    'line_items[0][price_data][product_data][name]': `Sample ${booking.hotelId} stay (${nights} nights)`,
    'line_items[0][quantity]': '1',
    'metadata[hotelId]': booking.hotelId,
    'metadata[checkIn]': booking.checkIn,
    'metadata[checkOut]': booking.checkOut,
    'metadata[guests]': String(booking.guests),
    'metadata[name]': booking.name,
    'metadata[email]': booking.email,
  });
  const response = await fetch(STRIPE_SESSIONS, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params,
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error('Unable to start test checkout. Please try again.');
  const session = await response.json();
  let url: URL;
  try { url = new URL(session.url); } catch { throw new Error('Unable to start test checkout. Please try again.'); }
  if (session.livemode !== false || url.protocol !== 'https:' || url.hostname !== 'checkout.stripe.com' || url.port || url.username || url.password) {
    throw new Error('Unable to start test checkout. Please try again.');
  }
  return url.toString();
}

export async function isTestPaymentPaid(id: unknown): Promise<boolean> {
  if (typeof id !== 'string' || !/^cs_test_[a-zA-Z0-9]{1,200}$/.test(id)) return false;
  try {
    const key = testKey();
    const response = await fetch(`${STRIPE_SESSIONS}/${id}`, {
      headers: { Authorization: `Bearer ${key}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return false;
    const session = await response.json();
    return session.id === id && session.livemode === false && session.payment_status === 'paid';
  } catch {
    return false;
  }
}
