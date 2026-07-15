export interface StoredArtifact {
  id: string;
  name: string;
  mimeType: string;
  webViewLink?: string;
}

export interface ReportStorage {
  storeSearchArtifact(researchId: string, displayId: string, data: unknown): Promise<StoredArtifact>;
  storeAnalysisArtifact(researchId: string, displayId: string, data: unknown): Promise<StoredArtifact>;
  createReportDoc(researchId: string, displayId: string, title: string, htmlOrContent: string): Promise<StoredArtifact>;
}
