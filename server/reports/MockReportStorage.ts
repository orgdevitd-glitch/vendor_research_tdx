import type { ReportStorage, StoredArtifact } from './ReportStorage.js';
import { randomUUID } from 'node:crypto';

export class MockReportStorage implements ReportStorage {
  readonly artifacts: StoredArtifact[] = [];

  async storeSearchArtifact(researchId: string, displayId: string, _data: unknown): Promise<StoredArtifact> {
    const a: StoredArtifact = {
      id: randomUUID(),
      name: `${displayId}-search.json`,
      mimeType: 'application/json',
      webViewLink: `mock://drive/${researchId}/search.json`,
    };
    this.artifacts.push(a);
    return a;
  }

  async storeAnalysisArtifact(researchId: string, displayId: string, _data: unknown): Promise<StoredArtifact> {
    const a: StoredArtifact = {
      id: randomUUID(),
      name: `${displayId}-analysis.json`,
      mimeType: 'application/json',
      webViewLink: `mock://drive/${researchId}/analysis.json`,
    };
    this.artifacts.push(a);
    return a;
  }

  async createReportDoc(researchId: string, displayId: string, title: string): Promise<StoredArtifact> {
    const a: StoredArtifact = {
      id: randomUUID(),
      name: title || `${displayId}-report`,
      mimeType: 'application/vnd.google-apps.document',
      webViewLink: `mock://docs/${researchId}/report`,
    };
    this.artifacts.push(a);
    return a;
  }
}
