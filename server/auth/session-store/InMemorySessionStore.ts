import type { SessionRecord } from '../AuthService.js';

export interface SessionStore {
  create(session: SessionRecord): Promise<void>;
  get(id: string): Promise<SessionRecord | null>;
  delete(id: string): Promise<void>;
  touch(id: string, expiresAt: Date): Promise<void>;
}

export class InMemorySessionStore implements SessionStore {
  private readonly sessions = new Map<string, SessionRecord>();

  async create(session: SessionRecord): Promise<void> {
    this.sessions.set(session.id, session);
  }

  async get(id: string): Promise<SessionRecord | null> {
    const s = this.sessions.get(id);
    if (!s) return null;
    if (s.expiresAt.getTime() < Date.now()) {
      this.sessions.delete(id);
      return null;
    }
    return s;
  }

  async delete(id: string): Promise<void> {
    this.sessions.delete(id);
  }

  async touch(id: string, expiresAt: Date): Promise<void> {
    const s = this.sessions.get(id);
    if (!s) return;
    s.lastSeenAt = new Date();
    s.expiresAt = expiresAt;
    this.sessions.set(id, s);
  }
}
