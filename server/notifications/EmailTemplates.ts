import type { NotificationPayload } from './NotificationService.js';
import { env } from '../config/env.js';

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
}

export function buildCompletedEmail(payload: NotificationPayload): EmailMessage {
  const to = env.ADMIN_NOTIFICATION_EMAIL || 'admin@localhost';
  return {
    to,
    subject: `[Vendor Scope] Готово: ${payload.displayId} — ${payload.vendorName}`,
    text: [
      `Исследование завершено.`,
      ``,
      `ID: ${payload.displayId}`,
      `Вендор: ${payload.vendorName}`,
      `Статус: ${payload.status}`,
      `Инициатор: ${payload.initiatorName} <${payload.initiatorEmail}>`,
      payload.summary ? `\nРезюме:\n${payload.summary}` : '',
      payload.reportLink ? `\nПолный отчёт: ${payload.reportLink}` : '',
      ``,
      `Ссылка на результат в приложении доступна инициатору по public token (не дублируется здесь полностью из соображений краткости админ-письма).`,
    ]
      .filter(Boolean)
      .join('\n'),
  };
}

export function buildFailedEmail(payload: NotificationPayload & { reason: string }): EmailMessage {
  const to = env.ADMIN_NOTIFICATION_EMAIL || 'admin@localhost';
  return {
    to,
    subject: `[Vendor Scope] Ошибка: ${payload.displayId} — ${payload.vendorName}`,
    text: [
      `Исследование завершилось с ошибкой.`,
      ``,
      `ID: ${payload.displayId}`,
      `Вендор: ${payload.vendorName}`,
      `Причина: ${payload.reason}`,
      `Инициатор: ${payload.initiatorName} <${payload.initiatorEmail}>`,
    ].join('\n'),
  };
}
