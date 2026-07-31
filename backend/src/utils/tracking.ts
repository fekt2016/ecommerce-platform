import crypto from 'crypto';

export function generateTrackingNumber(): string {
  const rand = crypto.randomBytes(4).toString('hex').toUpperCase();
  const timestamp = Date.now().toString(36).toUpperCase().slice(-4);
  return `TRK-${timestamp}-${rand}`;
}
