import { Channel, Status } from './enums';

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
  channel: Channel;
  priority?: number;
  retryCount?: number;
}

export interface StatusUpdatePayload {
  notificationId: string;
  channel: Channel;
  status: Status;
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
  batchId: string;
}
