import { beforeAll, vi } from 'vitest';

beforeAll(async () => {
  process.env.MOCK_RESEARCH_API = 'true';
  process.env.TASK_QUEUE_PROVIDER = 'local';
  process.env.SESSION_SECRET = 'test-session-secret-32chars!!';
  process.env.INTERNAL_TASK_SECRET = 'test-internal-secret';
  process.env.NODE_ENV = 'test';
  process.env.COOKIE_SECURE = 'false';

  if (!process.env.APP_ACCESS_CODE_HASH) {
    try {
      const argon2 = await import('argon2');
      process.env.APP_ACCESS_CODE_HASH = await argon2.hash('integration-test-code', {
        type: argon2.argon2id,
      });
    } catch {
      // argon2 optional for pure UI unit tests
    }
  }

  const g = globalThis as typeof globalThis & {
    window?: Window & typeof globalThis;
    document?: Document;
  };

  if (g.document && g.window) {
    await import('@testing-library/jest-dom/vitest');
    Object.defineProperty(g.window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  }
});
