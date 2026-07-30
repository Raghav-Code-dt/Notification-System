import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { WhatsappWorkerService } from './whatsapp-worker.service';

@Controller()
export class WhatsappWorkerController {
  private readonly logger = new Logger(WhatsappWorkerController.name);

  constructor(private readonly whatsappWorkerService: WhatsappWorkerService) {}

  @EventPattern('channel.whatsapp')
  async handleWhatsappTask(@Payload() data: any) {
    this.logger.log(`Received WhatsApp task for notification: ${data.notificationId}`);
    await this.whatsappWorkerService.sendWhatsapp(data);
  }
}
