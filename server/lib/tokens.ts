import { randomBytes } from 'node:crypto';
import { PUBLIC_TOKEN_BYTES } from '../config/research-limits.js';

export function generatePublicToken(bytes = PUBLIC_TOKEN_BYTES): string {
  return randomBytes(bytes).toString('base64url');
}

export function generateDisplayId(date = new Date(), sequence: number): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const seq = String(sequence).padStart(4, '0');
  return `VENDOR-${y}${m}${d}-${seq}`;
}
