export const COOKIE_NAME = 'vs_session';
export const IDEMPOTENCY_HEADER = 'idempotency-key';

export const STAGE_ORDER = [
  'request_received',
  'search_prepared',
  'searching',
  'sources_normalized',
  'analyzing',
  'validating',
  'storing_artifacts',
  'generating_report',
  'writing_result',
  'notifying',
  'completed',
] as const;
