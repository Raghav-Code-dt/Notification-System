import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { InAppWorkerService } from './in-app-worker.service';

@Controller()
export class InAppWorkerController {
  private readonly logger = new Logger(InAppWorkerController.name);

  constructor(private readonly inAppWorkerService: InAppWorkerService) {}

  @EventPattern('channel.inapp')
  async handleInAppTask(@Payload() data: any) {
    this.logger.log(`Received In-App task for notification: ${data.notificationId}`);
    await this.inAppWorkerService.sendInApp(data);
  }
}
