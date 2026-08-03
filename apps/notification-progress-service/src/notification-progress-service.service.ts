/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '@app/database';
import type { StatusUpdatePayload } from '@app/messaging';

@Injectable()
export class NotificationProgressService {
  private readonly logger = new Logger(NotificationProgressService.name);

  constructor(private readonly db: DatabaseService) {}

  async updateNotificationStatus(
    notificationId: string,
    channel: StatusUpdatePayload['channel'],
    status: StatusUpdatePayload['status'],
    error?: string,
  ): Promise<void> {
    if (error) {
      this.logger.error(
        `Status update FAILED for ${notificationId} on ${channel}: ${error}`,
      );
    } else {
      this.logger.log(
        `Status update ${status} for ${notificationId} on ${channel}`,
      );
    }

    const now = new Date();
    const normalizedError = error ?? null;

    try {
      await this.db.notification.update({
        where: { id: notificationId },
        data: {
          deliveries: {
            upsert: {
              where: {
                notificationId_channel: {
                  notificationId,
                  channel: channel as any,
                },
              },
              create: {
                channel: channel as any,
                status: status as any,
                sentAt: (status as any) === 'SENT' ? now : undefined,
                readAt: (status as any) === 'READ' ? now : undefined,
                error: normalizedError,
              },
              update: {
                status: status as any,
                sentAt: (status as any) === 'SENT' ? now : undefined,
                readAt: (status as any) === 'READ' ? now : undefined,
                error: normalizedError,
              },
            },
          },
        },
      });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      this.logger.error(
        `Failed to update DB for notification ${notificationId} on ${channel}: ${errorMessage}`,
      );
    }
  }
}
