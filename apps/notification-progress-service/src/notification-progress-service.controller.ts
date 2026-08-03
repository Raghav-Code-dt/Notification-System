import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { NotificationProgressService } from './notification-progress-service.service';
import type { StatusUpdatePayload } from '@app/messaging';

@Controller()
export class NotificationProgressServiceController {
  private readonly logger = new Logger(
    NotificationProgressServiceController.name,
  );

  constructor(
    private readonly notificationProgressServiceService: NotificationProgressService,
  ) {}

  @EventPattern('notification.status.update')
  async handleStatusUpdate(@Payload() data: StatusUpdatePayload) {
    this.logger.log(
      `Status update received for notification: ${data.notificationId} on channel ${data.channel} -> ${data.status}`,
    );
    await this.notificationProgressServiceService.updateNotificationStatus(
      data.notificationId,
      data.channel,
      data.status,
      data.error,
    );
  }
}
