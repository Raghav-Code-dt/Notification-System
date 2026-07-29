import { Controller, Get } from '@nestjs/common';
import { EmailWorkerService } from './email-worker.service';

@Controller()
export class EmailWorkerController {
  constructor(private readonly emailWorkerService: EmailWorkerService) {}

  @Get()
  getHello(): string {
    return this.emailWorkerService.getHello();
  }
}
