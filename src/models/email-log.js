import mongoose from 'mongoose';

/**
 * Record that an automatic email was sent, so the same email is never sent
 * twice (for example, a daily reminder run that is triggered twice). Entries
 * expire after 90 days.
 */
const emailLogSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, maxlength: 300 },
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 90 },
});

export const EmailLog = mongoose.models.EmailLog || mongoose.model('EmailLog', emailLogSchema);
