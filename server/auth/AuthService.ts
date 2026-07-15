export interface SessionRecord {
  id: string;
  createdAt: Date;
  expiresAt: Date;
  lastSeenAt: Date;
}

export interface AuthService {
  verifyAccessCode(code: string): Promise<boolean>;
  createSession(): Promise<SessionRecord>;
  destroySession(sessionId: string): Promise<void>;
}
