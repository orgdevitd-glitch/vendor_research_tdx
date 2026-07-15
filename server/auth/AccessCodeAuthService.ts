import * as argon2 from 'argon2';
import type { AuthService, SessionRecord } from './AuthService.js';
import type { SessionService } from './SessionService.js';
import { env } from '../config/env.js';
import { AppError } from '../lib/AppError.js';
import { logger } from '../monitoring/logger.js';

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class AccessCodeAuthService implements AuthService {
  private failureCount = 0;

  constructor(private readonly sessionService: SessionService) {}

  async verifyAccessCode(code: string): Promise<boolean> {
    // Read process.env directly so tests/CLI can set hash after module load
    const hash = process.env.APP_ACCESS_CODE_HASH || env.APP_ACCESS_CODE_HASH;
    if (!hash) {
      if (env.NODE_ENV === 'production') {
        throw new AppError('AUTH_MISCONFIGURED', 'Авторизация недоступна', 503);
      }
      logger.warn('APP_ACCESS_CODE_HASH is empty — rejecting all codes in non-production');
      return false;
    }

    // Progressive delay after failures (generic UX, no hint of validity)
    if (this.failureCount > 0) {
      await delay(Math.min(2000, 200 * this.failureCount));
    }

    try {
      const ok = await argon2.verify(hash, code);
      if (!ok) {
        this.failureCount += 1;
        return false;
      }
      this.failureCount = 0;
      return true;
    } catch {
      this.failureCount += 1;
      return false;
    }
  }

  async createSession(): Promise<SessionRecord> {
    return this.sessionService.createSession();
  }

  async destroySession(sessionId: string): Promise<void> {
    await this.sessionService.destroySession(sessionId);
  }
}
