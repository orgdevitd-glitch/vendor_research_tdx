import { describe, expect, it } from 'vitest';

// Simplified integration smoke without env reload issues
describe('health contract', () => {
  it('app error shape', async () => {
    const { createAppError } = await import('../../shared/schemas/api.js');
    const body = createAppError('X', 'msg', 'rid');
    expect(body.error.code).toBe('X');
    expect(body.error.requestId).toBe('rid');
  });
});
