export interface ProcessResearchTask {
  researchId: string;
  attempt?: number;
}

export interface TaskQueue {
  enqueueProcessResearch(task: ProcessResearchTask, delayMs?: number): Promise<void>;
}
