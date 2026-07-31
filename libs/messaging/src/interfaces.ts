export interface NotificationJobPayload {
  notificationId: string;
  contact: {
    phoneNumber?: string;
    email?: string;
    fcmToken?: string;
    whatsappCloudToken?: string;
  };
  subject?: string;
  body: string;
  channel: 'email' | 'sms' | 'whatsapp' | 'push' | 'inapp';
  priority?: number;
  retryCount?: number;
}

export interface StatusUpdatePayload {
  notificationId: string;
  status: 'PENDING' | 'SENT' | 'FAILED' | 'READ';
  error?: string;
}

export interface ProcessNotificationPayload {
  notificationId: string;
  userId: string;
  templateId: string;
  payload?: Record<string, unknown> | null;
  priority?: number | null;
  channels?: string[] | null;
}

export interface ProcessBroadcastPayload {
  templateId: string;
  payload?: Record<string, unknown> | null;
  priority?: number | null;
}
