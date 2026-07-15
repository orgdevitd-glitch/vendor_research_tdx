import { config as loadDotenv } from 'dotenv';
import { z } from 'zod';

loadDotenv();

const EnvSchema = z.object({
  APP_NAME: z.string().default('Vendor Scope'),
  APP_URL: z.string().default('http://localhost:5173'),
  PORT: z.coerce.number().default(3001),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  MOCK_RESEARCH_API: z
    .string()
    .default('true')
    .transform((v) => v === 'true' || v === '1'),
  APP_ACCESS_CODE_HASH: z.string().default(''),
  SESSION_SECRET: z.string().min(16).default('dev-session-secret-change-me!!'),
  SESSION_TTL_HOURS: z.coerce.number().default(8),
  COOKIE_SECURE: z
    .string()
    .default('false')
    .transform((v) => v === 'true' || v === '1'),
  TASK_QUEUE_PROVIDER: z.enum(['local', 'cloud_tasks']).default('local'),
  INTERNAL_TASK_SECRET: z.string().default('dev-internal-secret-change-me'),
  INTERNAL_TASK_BASE_URL: z.string().default('http://localhost:3001'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900_000),
  RATE_LIMIT_MAX_ATTEMPTS: z.coerce.number().default(5),
  PERPLEXITY_API_KEY: z.string().optional().default(''),
  PERPLEXITY_BASE_URL: z.string().default('https://api.perplexity.ai'),
  OPENAI_API_KEY: z.string().optional().default(''),
  OPENAI_MODEL: z.string().default('gpt-4o-2024-08-06'),
  GOOGLE_APPLICATION_CREDENTIALS: z.string().optional().default(''),
  GOOGLE_CLIENT_ID: z.string().optional().default(''),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(''),
  GOOGLE_REFRESH_TOKEN: z.string().optional().default(''),
  GOOGLE_SHEETS_SPREADSHEET_ID: z.string().optional().default(''),
  RESEARCH_REQUESTS_SHEET: z.string().default('ResearchRequests'),
  RESEARCH_RESULTS_SHEET: z.string().default('ResearchResults'),
  RESEARCH_EVENTS_SHEET: z.string().default('ResearchEvents'),
  REPORT_DRIVE_FOLDER_ID: z.string().optional().default(''),
  ADMIN_NOTIFICATION_EMAIL: z.string().optional().default(''),
  GMAIL_SENDER: z.string().optional().default(''),
  CLOUD_TASKS_PROJECT: z.string().optional().default(''),
  CLOUD_TASKS_LOCATION: z.string().optional().default(''),
  CLOUD_TASKS_QUEUE: z.string().optional().default(''),
  CLOUD_TASKS_SERVICE_ACCOUNT: z.string().optional().default(''),
  PROMPT_VERSION: z.string().default('v1'),
  SCHEMA_VERSION: z.string().default('v1'),
  FEATURE_QUICK_DEPTH: z
    .string()
    .default('false')
    .transform((v) => v === 'true' || v === '1'),
  FEATURE_EXTENDED_DEPTH: z
    .string()
    .default('false')
    .transform((v) => v === 'true' || v === '1'),
  E2E_TEST_MODE: z
    .string()
    .default('false')
    .transform((v) => v === 'true' || v === '1'),
  LOG_LEVEL: z.string().default('info'),
  MAX_ACTIVE_RESEARCHES_PER_SESSION: z.coerce.number().default(2),
});

export type Env = z.infer<typeof EnvSchema>;

export const env: Env = EnvSchema.parse(process.env);

export const isMockMode = env.MOCK_RESEARCH_API;
export const isProduction = env.NODE_ENV === 'production';
