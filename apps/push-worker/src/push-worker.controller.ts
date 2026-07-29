import { Controller, Get } from '@nestjs/common';
import { PushWorkerService } from './push-worker.service';

@Controller()
export class PushWorkerController {
  constructor(private readonly pushWorkerService: PushWorkerService) {}

  @Get()
  getHello(): string {
    return this.pushWorkerService.getHello();
  }
}
