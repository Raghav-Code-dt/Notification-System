import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { InAppWorkerService } from './in-app-worker.service';
import type { NotificationJobPayload } from '@app/messaging';

@Controller()
export class InAppWorkerController {
  private readonly logger = new Logger(InAppWorkerController.name);

  constructor(private readonly inAppWorkerService: InAppWorkerService) {}

  @EventPattern('channel.inapp')
  async handleInAppTask(@Payload() data: NotificationJobPayload) {
    this.logger.log(
      `Received In-App task for notification: ${data.notificationId}`,
    );
    await this.inAppWorkerService.sendInApp(data);
  }
}
