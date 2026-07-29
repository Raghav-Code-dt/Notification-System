import { Controller, Get } from '@nestjs/common';
import { WhatsappWorkerService } from './whatsapp-worker.service';

@Controller()
export class WhatsappWorkerController {
  constructor(private readonly whatsappWorkerService: WhatsappWorkerService) {}

  @Get()
  getHello(): string {
    return this.whatsappWorkerService.getHello();
  }
}
