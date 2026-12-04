import 'server-only';
import { z } from 'zod';
import { database } from '@/server/db';
import { Inquiry } from '@/server/models/Inquiry';

const name = z.string().trim().min(1).max(120);
const email = z.string().trim().max(254).email();
const date = z.iso.date();

export const inquirySchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('booking'),
    hotelId: z.enum(['santorini', 'bali', 'amalfi', 'maldives']),
    checkIn: date,
    checkOut: date,
    guests: z.number().int().min(1).max(20),
    name,
    email,
  }).strict(),
  z.object({
    type: z.literal('contact'),
    name,
    email,
    message: z.string().trim().min(1).max(5000),
  }).strict(),
  z.object({ type: z.literal('newsletter'), email }).strict(),
]).superRefine((value, ctx) => {
  if (value.type !== 'booking') return;
  const today = new Date().toISOString().slice(0, 10);
  if (value.checkIn < today) {
    ctx.addIssue({ code: 'custom', path: ['checkIn'], message: 'Check-in cannot be in the past.' });
  }
  if (value.checkOut <= value.checkIn) {
    ctx.addIssue({ code: 'custom', path: ['checkOut'], message: 'Check-out must be after check-in.' });
  }
});

export async function submitInquiry(input: z.infer<typeof inquirySchema>): Promise<void> {
  await database();
  await Inquiry.create(inquirySchema.parse(input));
}
