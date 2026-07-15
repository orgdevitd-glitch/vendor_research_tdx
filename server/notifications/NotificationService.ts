export interface NotificationPayload {
  researchId: string;
  displayId: string;
  vendorName: string;
  status: string;
  initiatorName: string;
  initiatorEmail: string;
  reportLink?: string;
  summary?: string;
}

export interface NotificationService {
  notifyResearchCompleted(payload: NotificationPayload): Promise<void>;
  notifyResearchFailed(payload: NotificationPayload & { reason: string }): Promise<void>;
}
