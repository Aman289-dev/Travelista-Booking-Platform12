import { inquirySchema, submitInquiry } from '@/server/inquiries';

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

  const parsed = inquirySchema.safeParse(input);
  if (!parsed.success) {
    return Response.json({ error: 'Invalid inquiry details.' }, { status: 400 });
  }
  try {
    await submitInquiry(parsed.data);
    return Response.json({ success: true }, { status: 201 });
  } catch {
    return Response.json({ error: 'Unable to submit inquiry. Please try again.' }, { status: 503 });
  }
}
