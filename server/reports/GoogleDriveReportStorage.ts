import { google } from 'googleapis';
import { env } from '../config/env.js';
import { AppError } from '../lib/AppError.js';
import { logger } from '../monitoring/logger.js';
import type { ReportStorage, StoredArtifact } from './ReportStorage.js';
import { getGoogleAuth } from '../integrations/google-drive/auth.js';

export class GoogleDriveReportStorage implements ReportStorage {
  private async drive() {
    const auth = await getGoogleAuth([
      'https://www.googleapis.com/auth/drive.file',
      'https://www.googleapis.com/auth/documents',
    ]);
    return google.drive({ version: 'v3', auth });
  }

  private async docs() {
    const auth = await getGoogleAuth(['https://www.googleapis.com/auth/documents']);
    return google.docs({ version: 'v1', auth });
  }

  private ensureConfigured(): void {
    if (!env.REPORT_DRIVE_FOLDER_ID) {
      throw new AppError('DRIVE_MISCONFIGURED', 'Google Drive не настроен', 503, { retryable: false });
    }
  }

  private async ensureVendorFolder(displayId: string): Promise<string> {
    this.ensureConfigured();
    const drive = await this.drive();
    const year = String(new Date().getFullYear());
    const yearFolder = await this.findOrCreateFolder(drive, year, env.REPORT_DRIVE_FOLDER_ID);
    return this.findOrCreateFolder(drive, displayId, yearFolder);
  }

  private async findOrCreateFolder(
    drive: Awaited<ReturnType<GoogleDriveReportStorage['drive']>>,
    name: string,
    parentId: string,
  ): Promise<string> {
    const q = `mimeType='application/vnd.google-apps.folder' and name='${name.replace(/'/g, "\\'")}' and '${parentId}' in parents and trashed=false`;
    const found = await drive.files.list({ q, fields: 'files(id,name)', spaces: 'drive' });
    const existing = found.data.files?.[0]?.id;
    if (existing) return existing;
    const created = await drive.files.create({
      requestBody: {
        name,
        mimeType: 'application/vnd.google-apps.folder',
        parents: [parentId],
      },
      fields: 'id',
    });
    if (!created.data.id) throw new AppError('DRIVE_FAILED', 'Не удалось создать папку', 502, { retryable: true });
    return created.data.id;
  }

  async storeSearchArtifact(researchId: string, displayId: string, data: unknown): Promise<StoredArtifact> {
    return this.uploadJson(researchId, displayId, 'search.json', data);
  }

  async storeAnalysisArtifact(researchId: string, displayId: string, data: unknown): Promise<StoredArtifact> {
    return this.uploadJson(researchId, displayId, 'analysis.json', data);
  }

  private async uploadJson(
    researchId: string,
    displayId: string,
    filename: string,
    data: unknown,
  ): Promise<StoredArtifact> {
    const folderId = await this.ensureVendorFolder(displayId);
    const drive = await this.drive();
    const res = await drive.files.create({
      requestBody: {
        name: filename,
        parents: [folderId],
        mimeType: 'application/json',
      },
      media: {
        mimeType: 'application/json',
        body: JSON.stringify(data, null, 2),
      },
      fields: 'id,name,webViewLink',
    });
    logger.info({ researchId, filename }, 'Stored Drive artifact');
    return {
      id: res.data.id ?? '',
      name: filename,
      mimeType: 'application/json',
      webViewLink: res.data.webViewLink ?? undefined,
    };
  }

  async createReportDoc(
    researchId: string,
    displayId: string,
    title: string,
    content: string,
  ): Promise<StoredArtifact> {
    const folderId = await this.ensureVendorFolder(displayId);
    const drive = await this.drive();
    const docs = await this.docs();

    const file = await drive.files.create({
      requestBody: {
        name: title,
        mimeType: 'application/vnd.google-apps.document',
        parents: [folderId],
      },
      fields: 'id,webViewLink',
    });
    const docId = file.data.id;
    if (!docId) throw new AppError('DOCS_FAILED', 'Не удалось создать документ', 502, { retryable: true });

    await docs.documents.batchUpdate({
      documentId: docId,
      requestBody: {
        requests: [
          {
            insertText: {
              location: { index: 1 },
              text: content,
            },
          },
        ],
      },
    });

    logger.info({ researchId, docId }, 'Created Google Doc report');
    return {
      id: docId,
      name: title,
      mimeType: 'application/vnd.google-apps.document',
      webViewLink: file.data.webViewLink ?? undefined,
    };
  }
}
