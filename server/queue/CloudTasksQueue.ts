import { google } from 'googleapis';
import type { ProcessResearchTask, TaskQueue } from './TaskQueue.js';
import { env } from '../config/env.js';
import { logger } from '../monitoring/logger.js';
import { AppError } from '../lib/AppError.js';

export class CloudTasksQueue implements TaskQueue {
  async enqueueProcessResearch(task: ProcessResearchTask, delayMs = 0): Promise<void> {
    if (!env.CLOUD_TASKS_PROJECT || !env.CLOUD_TASKS_LOCATION || !env.CLOUD_TASKS_QUEUE) {
      throw new AppError('QUEUE_MISCONFIGURED', 'Cloud Tasks не настроен', 503, { retryable: false });
    }

    const auth = new google.auth.GoogleAuth({
      scopes: ['https://www.googleapis.com/auth/cloud-platform'],
    });
    const client = google.cloudtasks({ version: 'v2', auth });
    const parent = `projects/${env.CLOUD_TASKS_PROJECT}/locations/${env.CLOUD_TASKS_LOCATION}/queues/${env.CLOUD_TASKS_QUEUE}`;
    const url = `${env.INTERNAL_TASK_BASE_URL}/api/internal/research/${task.researchId}/process`;

    const body = Buffer.from(JSON.stringify({ attempt: task.attempt ?? 0 })).toString('base64');
    const scheduleTime =
      delayMs > 0 ? new Date(Date.now() + delayMs).toISOString() : undefined;

    await client.projects.locations.queues.tasks.create({
      parent,
      requestBody: {
        task: {
          httpRequest: {
            httpMethod: 'POST',
            url,
            headers: {
              'Content-Type': 'application/json',
              'X-Internal-Secret': env.INTERNAL_TASK_SECRET,
            },
            body,
            ...(env.CLOUD_TASKS_SERVICE_ACCOUNT
              ? {
                  oidcToken: {
                    serviceAccountEmail: env.CLOUD_TASKS_SERVICE_ACCOUNT,
                  },
                }
              : {}),
          },
          ...(scheduleTime ? { scheduleTime } : {}),
        },
      },
    });

    logger.info({ researchId: task.researchId, delayMs }, 'CloudTasksQueue enqueue');
  }
}
