import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { PushWorkerService } from './push-worker.service';
import type { NotificationJobPayload } from '@app/messaging';

@Controller()
export class PushWorkerController {
  private readonly logger = new Logger(PushWorkerController.name);

  constructor(private readonly pushWorkerService: PushWorkerService) {}

  @EventPattern('channel.push')
  async handlePushTask(@Payload() data: NotificationJobPayload) {
    this.logger.log(
      `Received Push task for notification: ${data.notificationId}`,
    );
    await this.pushWorkerService.sendPush(data);
  }
}
