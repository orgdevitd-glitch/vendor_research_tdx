import { MAX_PIPELINE_ATTEMPTS, RETRY_DELAYS_MS } from '../config/research-limits.js';
import { isAppError } from '../lib/AppError.js';

export class ResearchRetryPolicy {
  shouldRetry(err: unknown, attempt: number): boolean {
    if (attempt > MAX_PIPELINE_ATTEMPTS) return false;
    if (isAppError(err)) {
      if (!err.retryable) return false;
      const nonRetryable = new Set([
        'VALIDATION_ERROR',
        'ANALYSIS_VALIDATION_FAILED',
        'UNAUTHORIZED',
        'FORBIDDEN',
        'AUTH_MISCONFIGURED',
        'SHEETS_MISCONFIGURED',
        'DRIVE_MISCONFIGURED',
        'SEARCH_MISCONFIGURED',
        'ANALYSIS_MISCONFIGURED',
        'GMAIL_MISCONFIGURED',
        'GOOGLE_AUTH_MISCONFIGURED',
      ]);
      if (nonRetryable.has(err.code)) return false;
      return err.retryable;
    }
    // Unknown errors are retryable by default
    return true;
  }

  delayForAttempt(attempt: number): number {
    // attempt is 1-based after failure
    const idx = Math.min(attempt - 1, RETRY_DELAYS_MS.length - 1);
    return RETRY_DELAYS_MS[idx] ?? RETRY_DELAYS_MS[RETRY_DELAYS_MS.length - 1]!;
  }
}
