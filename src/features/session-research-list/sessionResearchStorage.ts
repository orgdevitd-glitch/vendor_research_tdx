import type { ResearchStatus } from '@shared/schemas/research';

const KEY = 'vendor-scope:session-research';
const MAX = 5;

export type SessionResearchItem = {
  publicToken: string;
  displayId: string;
  vendorName: string;
  createdAt: string;
  status: ResearchStatus;
};

export function loadSessionResearch(): SessionResearchItem[] {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SessionResearchItem[];
    return Array.isArray(parsed) ? parsed.slice(0, MAX) : [];
  } catch {
    return [];
  }
}

export function upsertSessionResearch(item: SessionResearchItem): void {
  const list = loadSessionResearch().filter((x) => x.publicToken !== item.publicToken);
  list.unshift(item);
  sessionStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
}

export function updateSessionResearchStatus(
  publicToken: string,
  status: ResearchStatus,
): void {
  const list = loadSessionResearch().map((x) =>
    x.publicToken === publicToken ? { ...x, status } : x,
  );
  sessionStorage.setItem(KEY, JSON.stringify(list));
}

export function clearSessionResearch(): void {
  sessionStorage.removeItem(KEY);
}

export function getActiveSessionResearch(): SessionResearchItem | null {
  return (
    loadSessionResearch().find(
      (x) => x.status === 'queued' || x.status === 'processing',
    ) ?? null
  );
}
