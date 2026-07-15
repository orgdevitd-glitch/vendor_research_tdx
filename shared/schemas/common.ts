import { z } from 'zod';

/** Strip trailing slashes and lowercase host for consistent comparison. */
export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed.includes('://') ? trimmed : `https://${trimmed}`);
    url.hash = '';
    const pathname = url.pathname.replace(/\/+$/, '') || '';
    const normalizedPath = pathname === '/' ? '' : pathname;
    return `${url.protocol}//${url.host.toLowerCase()}${normalizedPath}${url.search}`;
  } catch {
    return trimmed;
  }
}

export const urlStringSchema = z
  .string()
  .trim()
  .min(1, 'URL не может быть пустым')
  .refine(
    (value) => {
      try {
        const candidate = value.includes('://') ? value : `https://${value}`;
        const parsed = new URL(candidate);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Некорректный URL' },
  );

export const normalizeUrlSchema = urlStringSchema.transform(normalizeUrl);

export const nonEmptyStringSchema = z.string().trim().min(1);

export const optionalTrimmedStringSchema = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined);
