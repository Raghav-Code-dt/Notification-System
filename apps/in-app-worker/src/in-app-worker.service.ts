import { Injectable, Logger } from '@nestjs/common';
import {
  RabbitmqPublisherService,
  NotificationJobPayload,
} from '@app/messaging';

@Injectable()
export class InAppWorkerService {
  private readonly logger = new Logger(InAppWorkerService.name);

  private readonly MAX_RETRIES = 5;

  constructor(private readonly rabbitmqPublisher: RabbitmqPublisherService) {}

  async sendInApp(data: NotificationJobPayload) {
    const { notificationId, body, priority, retryCount = 0 } = data;

    try {
      this.logger.log(
        `[ATTEMPT ${retryCount + 1}] Broadcasting In-App Notification (WebSocket)...`,
      );
      // Mock WebSocket broadcast
      this.logger.log(`In-App Sent: ${body}`);

      await this.rabbitmqPublisher.publishStatusUpdate(
        notificationId,
        'inapp',
        'SENT',
      );
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      this.logger.error(
        `Failed to send In-App for ${notificationId}: ${errorMessage}`,
      );

      if (retryCount < this.MAX_RETRIES) {
        const backoffMs = Math.pow(2, retryCount + 1) * 1000;
        this.logger.warn(`Scheduling retry in ${backoffMs}ms...`);
        const retryPayload = { ...data, retryCount: retryCount + 1 };
        await this.rabbitmqPublisher.scheduleNotification(
          'channel.inapp',
          retryPayload,
          backoffMs,
          priority,
        );
      } else {
        this.logger.error(
          `Max retries reached for ${notificationId}. Marking as FAILED.`,
        );
        await this.rabbitmqPublisher.publishStatusUpdate(
          notificationId,
          'inapp',
          'FAILED',
          errorMessage,
        );
      }
    }
  }
}
