import { google } from 'googleapis';
import type { CreateResearchInput, ResearchResult, ResearchStage } from '../../shared/types/index.js';
import type { ResearchStatus } from '../../shared/schemas/research.js';
import type { CheckpointState, ResearchRecord, ResearchRepository } from './ResearchRepository.js';
import { getGoogleAuth } from '../integrations/google-drive/auth.js';
import { env } from '../config/env.js';
import { AppError } from '../lib/AppError.js';
import { logger } from '../monitoring/logger.js';

/** Column indices for ResearchRequests sheet (A=0). */
export const REQUEST_COLUMNS = [
  'id',
  'displayId',
  'publicToken',
  'sessionId',
  'idempotencyKey',
  'status',
  'stage',
  'vendorName',
  'officialWebsite',
  'country',
  'analysisRegion',
  'categories',
  'knownBrands',
  'knownCompetitors',
  'prioritySources',
  'researchGoal',
  'additionalContext',
  'initiatorName',
  'initiatorEmail',
  'depth',
  'resultJson',
  'failureReason',
  'checkpointsJson',
  'createdAt',
  'updatedAt',
  'completedAt',
] as const;

function joinList(v: string[]): string {
  return v.join(' | ');
}

function splitList(v: string): string[] {
  if (!v) return [];
  return v.split('|').map((s) => s.trim()).filter(Boolean);
}

export class GoogleSheetsResearchRepository implements ResearchRepository {
  private async sheets() {
    const auth = await getGoogleAuth(['https://www.googleapis.com/auth/spreadsheets']);
    return google.sheets({ version: 'v4', auth });
  }

  private ensureConfigured(): void {
    if (!env.GOOGLE_SHEETS_SPREADSHEET_ID) {
      throw new AppError('SHEETS_MISCONFIGURED', 'Google Sheets не настроен', 503, { retryable: false });
    }
  }

  private rowToRecord(row: string[]): ResearchRecord {
    const get = (i: number) => row[i] ?? '';
    return {
      id: get(0),
      displayId: get(1),
      publicToken: get(2),
      sessionId: get(3),
      idempotencyKey: get(4),
      status: get(5) as ResearchStatus,
      stage: get(6) as ResearchStage,
      vendorName: get(7),
      officialWebsite: get(8) || undefined,
      country: get(9),
      analysisRegion: get(10),
      categories: splitList(get(11)),
      knownBrands: splitList(get(12)),
      knownCompetitors: splitList(get(13)),
      prioritySources: splitList(get(14)),
      researchGoal: get(15) || undefined,
      additionalContext: get(16) || undefined,
      initiatorName: get(17),
      initiatorEmail: get(18),
      depth: (get(19) || 'standard') as ResearchRecord['depth'],
      result: get(20) ? (JSON.parse(get(20)) as ResearchResult) : null,
      failureReason: get(21) || null,
      checkpoints: get(22) ? (JSON.parse(get(22)) as CheckpointState) : {},
      createdAt: get(23),
      updatedAt: get(24),
      completedAt: get(25) || null,
    };
  }

  private recordToRow(r: ResearchRecord): string[] {
    return [
      r.id,
      r.displayId,
      r.publicToken,
      r.sessionId,
      r.idempotencyKey,
      r.status,
      r.stage,
      r.vendorName,
      r.officialWebsite ?? '',
      r.country,
      r.analysisRegion,
      joinList(r.categories),
      joinList(r.knownBrands),
      joinList(r.knownCompetitors),
      joinList(r.prioritySources),
      r.researchGoal ?? '',
      r.additionalContext ?? '',
      r.initiatorName,
      r.initiatorEmail,
      r.depth,
      r.result ? JSON.stringify(r.result) : '',
      r.failureReason ?? '',
      JSON.stringify(r.checkpoints ?? {}),
      r.createdAt,
      r.updatedAt,
      r.completedAt ?? '',
    ];
  }

  private async getAllRows(): Promise<string[][]> {
    this.ensureConfigured();
    const sheets = await this.sheets();
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: env.GOOGLE_SHEETS_SPREADSHEET_ID,
      range: `${env.RESEARCH_REQUESTS_SHEET}!A2:Z`,
    });
    return (res.data.values as string[][] | undefined) ?? [];
  }

  private async findRowIndexById(id: string): Promise<{ row: string[]; index: number } | null> {
    const rows = await this.getAllRows();
    const index = rows.findIndex((r) => r[0] === id);
    if (index < 0) return null;
    return { row: rows[index]!, index };
  }

  async create(
    input: CreateResearchInput & {
      sessionId: string;
      id: string;
      displayId: string;
      publicToken: string;
    },
  ): Promise<ResearchRecord> {
    this.ensureConfigured();
    const now = new Date().toISOString();
    const record: ResearchRecord = {
      id: input.id,
      displayId: input.displayId,
      publicToken: input.publicToken,
      sessionId: input.sessionId,
      idempotencyKey: input.idempotencyKey,
      status: 'queued',
      stage: 'request_received',
      vendorName: input.vendorName,
      officialWebsite: input.officialWebsite,
      country: input.country,
      analysisRegion: input.analysisRegion,
      categories: input.categories,
      knownBrands: input.knownBrands,
      knownCompetitors: input.knownCompetitors,
      prioritySources: input.prioritySources,
      researchGoal: input.researchGoal || undefined,
      additionalContext: input.additionalContext || undefined,
      initiatorName: input.initiatorName,
      initiatorEmail: input.initiatorEmail,
      depth: input.depth,
      result: null,
      failureReason: null,
      checkpoints: { attempt: 0 },
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    };

    const sheets = await this.sheets();
    await sheets.spreadsheets.values.append({
      spreadsheetId: env.GOOGLE_SHEETS_SPREADSHEET_ID,
      range: `${env.RESEARCH_REQUESTS_SHEET}!A:Z`,
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      requestBody: { values: [this.recordToRow(record)] },
    });
    await this.appendEvent(record.id, 'created');
    logger.info({ id: record.id, displayId: record.displayId }, 'Sheets research created');
    return record;
  }

  async findById(id: string): Promise<ResearchRecord | null> {
    const found = await this.findRowIndexById(id);
    return found ? this.rowToRecord(found.row) : null;
  }

  async findByPublicToken(token: string): Promise<ResearchRecord | null> {
    const rows = await this.getAllRows();
    const row = rows.find((r) => r[2] === token);
    return row ? this.rowToRecord(row) : null;
  }

  async findByIdempotencyKey(sessionId: string, key: string): Promise<ResearchRecord | null> {
    const rows = await this.getAllRows();
    const row = rows.find((r) => r[3] === sessionId && r[4] === key);
    return row ? this.rowToRecord(row) : null;
  }

  async listBySession(sessionId: string): Promise<ResearchRecord[]> {
    const rows = await this.getAllRows();
    return rows
      .filter((r) => r[3] === sessionId)
      .map((r) => this.rowToRecord(r))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async countActiveBySession(sessionId: string): Promise<number> {
    const list = await this.listBySession(sessionId);
    return list.filter((r) => r.status === 'queued' || r.status === 'processing').length;
  }

  async nextDisplaySequence(date: Date): Promise<number> {
    const prefix = `VENDOR-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}-`;
    const rows = await this.getAllRows();
    let max = 0;
    for (const r of rows) {
      const displayId = r[1] ?? '';
      if (displayId.startsWith(prefix)) {
        const n = Number(displayId.slice(prefix.length));
        if (!Number.isNaN(n) && n > max) max = n;
      }
    }
    return max + 1;
  }

  private async writeRecord(record: ResearchRecord, rowIndex: number): Promise<void> {
    const sheets = await this.sheets();
    // rowIndex is 0-based within data rows starting at sheet row 2
    const sheetRow = rowIndex + 2;
    await sheets.spreadsheets.values.update({
      spreadsheetId: env.GOOGLE_SHEETS_SPREADSHEET_ID,
      range: `${env.RESEARCH_REQUESTS_SHEET}!A${sheetRow}:Z${sheetRow}`,
      valueInputOption: 'RAW',
      requestBody: { values: [this.recordToRow(record)] },
    });
  }

  async updateStatus(
    id: string,
    status: ResearchStatus,
    stage: ResearchStage,
    extra?: Partial<ResearchRecord>,
  ): Promise<ResearchRecord> {
    const found = await this.findRowIndexById(id);
    if (!found) throw new AppError('NOT_FOUND', 'Исследование не найдено', 404);
    const record = this.rowToRecord(found.row);
    Object.assign(record, extra ?? {}, {
      status,
      stage,
      updatedAt: new Date().toISOString(),
    });
    if (status === 'completed' || status === 'failed' || status === 'review_required') {
      record.completedAt = record.completedAt ?? new Date().toISOString();
    }
    await this.writeRecord(record, found.index);
    await this.appendEvent(id, 'status_updated', { status, stage });
    return record;
  }

  async updateCheckpoints(id: string, checkpoints: CheckpointState): Promise<ResearchRecord> {
    const found = await this.findRowIndexById(id);
    if (!found) throw new AppError('NOT_FOUND', 'Исследование не найдено', 404);
    const record = this.rowToRecord(found.row);
    record.checkpoints = { ...record.checkpoints, ...checkpoints };
    record.updatedAt = new Date().toISOString();
    await this.writeRecord(record, found.index);
    return record;
  }

  async saveResult(id: string, result: ResearchResult, status: ResearchStatus): Promise<ResearchRecord> {
    const found = await this.findRowIndexById(id);
    if (!found) throw new AppError('NOT_FOUND', 'Исследование не найдено', 404);
    const record = this.rowToRecord(found.row);
    record.result = result;
    record.status = status;
    if (status === 'completed') record.stage = 'completed';
    record.updatedAt = new Date().toISOString();
    record.completedAt = new Date().toISOString();
    await this.writeRecord(record, found.index);

    // Also append to results sheet
    const sheets = await this.sheets();
    await sheets.spreadsheets.values.append({
      spreadsheetId: env.GOOGLE_SHEETS_SPREADSHEET_ID,
      range: `${env.RESEARCH_RESULTS_SHEET}!A:E`,
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      requestBody: {
        values: [[id, record.displayId, status, JSON.stringify(result), record.updatedAt]],
      },
    });
    await this.appendEvent(id, 'result_saved', { status });
    return record;
  }

  async appendEvent(researchId: string, event: string, payload?: unknown): Promise<void> {
    this.ensureConfigured();
    const sheets = await this.sheets();
    await sheets.spreadsheets.values.append({
      spreadsheetId: env.GOOGLE_SHEETS_SPREADSHEET_ID,
      range: `${env.RESEARCH_EVENTS_SHEET}!A:D`,
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      requestBody: {
        values: [[researchId, event, JSON.stringify(payload ?? {}), new Date().toISOString()]],
      },
    });
  }
}
