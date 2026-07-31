import { Injectable, Logger } from '@nestjs/common';
import {
  RabbitmqPublisherService,
  NotificationJobPayload,
} from '@app/messaging';

@Injectable()
export class InAppWorkerService {
  private readonly logger = new Logger(InAppWorkerService.name);

  constructor(private readonly rabbitmqPublisher: RabbitmqPublisherService) {}

  async sendInApp(data: NotificationJobPayload) {
    const { notificationId, body } = data;

    this.logger.log(`Broadcasting In-App Notification (WebSocket)...`);
    // Mock WebSocket broadcast
    this.logger.log(`In-App Sent: ${body}`);

    await this.rabbitmqPublisher.publishStatusUpdate(notificationId, 'SENT');
  }
}
