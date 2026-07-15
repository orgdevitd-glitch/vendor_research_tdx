import type { ProcessResearchTask, TaskQueue } from './TaskQueue.js';
import { logger } from '../monitoring/logger.js';
import { env } from '../config/env.js';

export type ProcessHandler = (task: ProcessResearchTask) => Promise<void>;

export class LocalTaskQueue implements TaskQueue {
  private handler: ProcessHandler | null = null;
  private readonly pending = new Map<string, NodeJS.Timeout>();

  setHandler(handler: ProcessHandler): void {
    this.handler = handler;
  }

  async enqueueProcessResearch(task: ProcessResearchTask, delayMs = 0): Promise<void> {
    const key = `${task.researchId}:${task.attempt ?? 0}:${Date.now()}`;
    logger.info({ researchId: task.researchId, delayMs }, 'LocalTaskQueue enqueue');

    const run = async () => {
      this.pending.delete(key);
      if (!this.handler) {
        // Fallback HTTP self-call for process isolation simulation
        try {
          await fetch(`${env.INTERNAL_TASK_BASE_URL}/api/internal/research/${task.researchId}/process`, {
            method: 'POST',
            headers: {
              'content-type': 'application/json',
              'x-internal-secret': env.INTERNAL_TASK_SECRET,
            },
            body: JSON.stringify({ attempt: task.attempt ?? 0 }),
          });
        } catch (err) {
          logger.error({ err, researchId: task.researchId }, 'LocalTaskQueue self-call failed');
        }
        return;
      }
      try {
        await this.handler(task);
      } catch (err) {
        logger.error({ err, researchId: task.researchId }, 'LocalTaskQueue handler failed');
      }
    };

    if (delayMs <= 0) {
      setImmediate(() => void run());
    } else {
      const t = setTimeout(() => void run(), delayMs);
      this.pending.set(key, t);
    }
  }

  clear(): void {
    for (const t of this.pending.values()) clearTimeout(t);
    this.pending.clear();
  }
}
