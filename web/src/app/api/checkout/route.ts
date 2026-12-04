import { bookingForCheckout, createCheckout } from '@/server/checkout';

const MAX_BODY_BYTES = 16 * 1024;

export async function POST(request: Request) {
  let input: unknown;
  try {
    const reader = request.body?.getReader();
    if (!reader) return Response.json({ error: 'Invalid request body.' }, { status: 400 });
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        return Response.json({ error: 'Request body is too large.' }, { status: 413 });
      }
      chunks.push(value);
    }
    const body = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      body.set(chunk, offset);
      offset += chunk.byteLength;
    }
    input = JSON.parse(new TextDecoder().decode(body));
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const booking = bookingForCheckout(input);
  if (!booking) return Response.json({ error: 'Invalid booking details or stay longer than 30 nights.' }, { status: 400 });
  try {
    return Response.json({ url: await createCheckout(booking) });
  } catch (error) {
    const message = error instanceof Error && (error.message.startsWith('Test checkout'))
      ? error.message : 'Unable to start test checkout. Please try again.';
    return Response.json({ error: message }, { status: 503 });
  }
}
