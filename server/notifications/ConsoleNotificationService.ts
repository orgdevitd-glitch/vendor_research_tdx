import type { NotificationPayload, NotificationService } from './NotificationService.js';
import { buildCompletedEmail, buildFailedEmail } from './EmailTemplates.js';
import { logger } from '../monitoring/logger.js';

export class ConsoleNotificationService implements NotificationService {
  readonly sent: Array<{ type: string; payload: unknown }> = [];

  async notifyResearchCompleted(payload: NotificationPayload): Promise<void> {
    const email = buildCompletedEmail(payload);
    this.sent.push({ type: 'completed', payload: email });
    logger.info({ to: email.to, subject: email.subject, displayId: payload.displayId }, 'Console notify completed');
  }

  async notifyResearchFailed(payload: NotificationPayload & { reason: string }): Promise<void> {
    const email = buildFailedEmail(payload);
    this.sent.push({ type: 'failed', payload: email });
    logger.info({ to: email.to, subject: email.subject, displayId: payload.displayId }, 'Console notify failed');
  }
}
