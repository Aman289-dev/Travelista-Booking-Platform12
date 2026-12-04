import 'server-only';
import { model, models, Schema } from 'mongoose';

const inquirySchema = new Schema({
  type: { type: String, required: true, enum: ['booking', 'contact', 'newsletter'] },
  email: { type: String, required: true },
  name: String,
  message: String,
  hotelId: String,
  checkIn: String,
  checkOut: String,
  guests: Number,
}, { timestamps: true });

export const Inquiry = models.Inquiry ?? model('Inquiry', inquirySchema);
