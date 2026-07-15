import type { Page, ConsoleMessage } from '@playwright/test';
import { expect } from '@playwright/test';

const ALLOWED_CONSOLE_PATTERNS = [
  /Download the React DevTools/,
  /\[vite\]/,
  /Failed to load resource: the server responded with a status of 404 \(Not Found\)/,
];

const ALLOWED_REQUEST_FAILURES = [
  /favicon\.ico/,
  /fonts\.gstatic\.com/,
  /fonts\.googleapis\.com/,
];

export class ConsoleMonitor {
  readonly errors: string[] = [];
  readonly pageErrors: string[] = [];
  readonly rejections: string[] = [];
  readonly failedRequests: string[] = [];

  constructor(private readonly page: Page) {
    page.on('console', (msg: ConsoleMessage) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!ALLOWED_CONSOLE_PATTERNS.some((p) => p.test(text))) {
          this.errors.push(text);
        }
      }
    });
    page.on('pageerror', (err) => {
      this.pageErrors.push(err.message);
    });
    page.on('requestfailed', (req) => {
      const url = req.url();
      const failure = `${req.method()} ${url} — ${req.failure()?.errorText ?? 'failed'}`;
      const allowed =
        ALLOWED_REQUEST_FAILURES.some((p) => p.test(url)) ||
        (req.failure()?.errorText === 'net::ERR_ABORTED' && /\/api\//.test(url));
      if (!allowed) {
        this.failedRequests.push(failure);
      }
    });
    page.on('weberror', (err) => {
      this.rejections.push(String(err));
    });
  }

  assertClean() {
    expect(this.pageErrors, 'pageerror').toEqual([]);
    expect(this.rejections, 'unhandled rejection').toEqual([]);
    expect(this.failedRequests, 'failed requests').toEqual([]);
    expect(this.errors, 'console.error').toEqual([]);
  }
}

export function attachConsoleMonitor(page: Page) {
  return new ConsoleMonitor(page);
}
