import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { EmailWorkerService } from './email-worker.service';
import type { NotificationJobPayload } from '@app/messaging';

@Controller()
export class EmailWorkerController {
  private readonly logger = new Logger(EmailWorkerController.name);

  constructor(private readonly emailService: EmailWorkerService) {}

  @EventPattern('channel.email')
  async handleEmailDispatch(@Payload() data: NotificationJobPayload) {
    this.logger.log(
      `Received email task for notification: ${data.notificationId}`,
    );
    await this.emailService.sendEmail(data);
  }
}
