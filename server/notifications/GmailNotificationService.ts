import { google } from 'googleapis';
import type { NotificationPayload, NotificationService } from './NotificationService.js';
import { buildCompletedEmail, buildFailedEmail } from './EmailTemplates.js';
import { getGoogleAuth } from '../integrations/google-drive/auth.js';
import { env } from '../config/env.js';
import { AppError } from '../lib/AppError.js';
import { logger } from '../monitoring/logger.js';

function toBase64Url(raw: string): string {
  return Buffer.from(raw)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export class GmailNotificationService implements NotificationService {
  private async send(raw: { to: string; subject: string; text: string }): Promise<void> {
    if (!env.GMAIL_SENDER && !env.ADMIN_NOTIFICATION_EMAIL) {
      throw new AppError('GMAIL_MISCONFIGURED', 'Gmail не настроен', 503, { retryable: false });
    }
    const auth = await getGoogleAuth(['https://www.googleapis.com/auth/gmail.send']);
    const gmail = google.gmail({ version: 'v1', auth });
    const from = env.GMAIL_SENDER || env.ADMIN_NOTIFICATION_EMAIL;
    const message = [
      `From: ${from}`,
      `To: ${raw.to}`,
      `Subject: ${raw.subject}`,
      'Content-Type: text/plain; charset=utf-8',
      '',
      raw.text,
    ].join('\r\n');

    await gmail.users.messages.send({
      userId: 'me',
      requestBody: { raw: toBase64Url(message) },
    });
    logger.info({ to: raw.to, subject: raw.subject }, 'Gmail sent');
  }

  async notifyResearchCompleted(payload: NotificationPayload): Promise<void> {
    await this.send(buildCompletedEmail(payload));
  }

  async notifyResearchFailed(payload: NotificationPayload & { reason: string }): Promise<void> {
    await this.send(buildFailedEmail(payload));
  }
}
