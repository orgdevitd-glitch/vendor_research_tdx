import type { ResearchPublicView } from '@shared/types';

export const mockCompletedResearch: ResearchPublicView = {
  id: '00000000-0000-4000-8000-000000000001',
  displayId: 'VENDOR-20260714-0001',
  publicToken: 'mock-public-token',
  status: 'completed',
  stage: 'completed',
  statusLabel: 'Завершено',
  stageLabel: 'Готово',
  vendorName: 'ООО Пример',
  initiatorName: 'Иван Иванов',
  initiatorEmail: 'buyer@example.com',
  createdAt: '2026-07-14T10:00:00.000Z',
  updatedAt: '2026-07-14T10:05:00.000Z',
  completedAt: '2026-07-14T10:05:00.000Z',
  failureReason: null,
  result: {
    executiveSummary:
      'Вендор выглядит релевантным для запрошенных категорий по открытым источникам.',
    recommendation: 'go',
    confidence: 4,
    strengths: ['Соответствие категориям', 'Публичное присутствие'],
    risks: ['Ограниченный объём независимых отзывов'],
    missingInfo: ['Детали SLA'],
    scores: {
      reliability: 4,
      marketPresence: 4,
      productFit: 4,
      financialSignals: 3,
      riskFlags: 2,
    },
    reportConfirmed: true,
  },
};

export const mockQueuedResearch: ResearchPublicView = {
  ...mockCompletedResearch,
  id: '00000000-0000-4000-8000-000000000002',
  displayId: 'VENDOR-20260714-0002',
  publicToken: 'mock-queued-token',
  status: 'queued',
  stage: 'request_received',
  statusLabel: 'В очереди',
  stageLabel: 'Заявка принята',
  completedAt: null,
  result: null,
};
