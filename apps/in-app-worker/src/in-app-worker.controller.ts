import { Controller, Get } from '@nestjs/common';
import { InAppWorkerService } from './in-app-worker.service';

@Controller()
export class InAppWorkerController {
  constructor(private readonly inAppWorkerService: InAppWorkerService) {}

  @Get()
  getHello(): string {
    return this.inAppWorkerService.getHello();
  }
}
