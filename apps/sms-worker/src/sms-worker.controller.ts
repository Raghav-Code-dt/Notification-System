import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { SmsWorkerService } from './sms-worker.service';
import type { NotificationJobPayload } from '@app/messaging';

@Controller()
export class SmsWorkerController {
  private readonly logger = new Logger(SmsWorkerController.name);

  constructor(private readonly smsWorkerService: SmsWorkerService) {}

  @EventPattern('channel.sms')
  async handleSmsTask(@Payload() data: NotificationJobPayload) {
    this.logger.log(
      `Received SMS task for notification: ${data.notificationId}`,
    );
    await this.smsWorkerService.sendSms(data);
  }
}
