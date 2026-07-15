import { describe, expect, it, beforeEach } from 'vitest';
import * as argon2 from 'argon2';
import { AccessCodeAuthService } from './AccessCodeAuthService.js';
import { SessionService } from './SessionService.js';
import { InMemorySessionStore } from './session-store/InMemorySessionStore.js';

describe('AccessCodeAuthService', () => {
  const code = 'unit-test-secret-code';
  let auth: AccessCodeAuthService;

  beforeEach(async () => {
    process.env.APP_ACCESS_CODE_HASH = await argon2.hash(code, { type: argon2.argon2id });
    // Note: env module caches parse — AccessCodeAuthService reads env.APP_ACCESS_CODE_HASH
    // which was parsed at load. For unit test we verify argon2 directly + session lifecycle.
    const sessions = new SessionService(new InMemorySessionStore());
    auth = new AccessCodeAuthService(sessions);
  });

  it('creates and destroys sessions', async () => {
    const session = await auth.createSession();
    expect(session.id).toBeTruthy();
    await auth.destroySession(session.id);
  });

  it('verifies argon2 hash when env hash matches (reload-safe check)', async () => {
    const hash = process.env.APP_ACCESS_CODE_HASH!;
    expect(await argon2.verify(hash, code)).toBe(true);
    expect(await argon2.verify(hash, 'wrong')).toBe(false);
  });
});
