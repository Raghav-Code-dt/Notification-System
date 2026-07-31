import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { NotificationOrchestratorService } from './notification-orchestrator.service';
import type {
  ProcessNotificationPayload,
  StatusUpdatePayload,
  ProcessBroadcastPayload,
} from '@app/messaging';

@Controller()
export class NotificationOrchestratorController {
  private readonly logger = new Logger(NotificationOrchestratorController.name);

  constructor(
    private readonly orchestratorService: NotificationOrchestratorService,
  ) {}

  @EventPattern('notification.process')
  async handleProcessNotification(
    @Payload() data: ProcessNotificationPayload,
    @Ctx() context: RmqContext,
  ) {
    this.logger.log(`Processing notification: ${data.notificationId}`);

    // In a production app with manual ack, you would do:
    // const channel = context.getChannelRef();
    // const originalMsg = context.getMessage();

    await this.orchestratorService.processNotification(data);
  }

  @EventPattern('notification.status.update')
  async handleStatusUpdate(@Payload() data: StatusUpdatePayload) {
    this.logger.log(
      `Status update received for notification: ${data.notificationId} -> ${data.status}`,
    );
    await this.orchestratorService.updateNotificationStatus(
      data.notificationId,
      data.status,
      data.error,
    );
  }

  @EventPattern('notification.broadcast')
  async handleBroadcastNotification(@Payload() data: ProcessBroadcastPayload) {
    this.logger.log(`Processing massive broadcast...`);
    await this.orchestratorService.processBroadcast(data);
  }
}
