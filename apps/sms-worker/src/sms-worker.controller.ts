import { Controller, Get } from '@nestjs/common';
import { SmsWorkerService } from './sms-worker.service';

@Controller()
export class SmsWorkerController {
  constructor(private readonly smsWorkerService: SmsWorkerService) {}

  @Get()
  getHello(): string {
    return this.smsWorkerService.getHello();
  }
}
