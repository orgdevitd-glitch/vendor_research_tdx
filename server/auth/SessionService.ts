import { randomUUID } from 'node:crypto';
import type { SessionRecord } from './AuthService.js';
import type { SessionStore } from './session-store/InMemorySessionStore.js';
import { env } from '../config/env.js';

export class SessionService {
  constructor(private readonly store: SessionStore) {}

  async createSession(): Promise<SessionRecord> {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + env.SESSION_TTL_HOURS * 60 * 60 * 1000);
    const session: SessionRecord = {
      id: randomUUID(),
      createdAt: now,
      expiresAt,
      lastSeenAt: now,
    };
    await this.store.create(session);
    return session;
  }

  async getSession(id: string): Promise<SessionRecord | null> {
    return this.store.get(id);
  }

  async destroySession(id: string): Promise<void> {
    await this.store.delete(id);
  }
}
