import { Controller, Get } from '@nestjs/common';
import { NotificationOrchestratorService } from './notification-orchestrator.service';

@Controller()
export class NotificationOrchestratorController {
  constructor(private readonly notificationOrchestratorService: NotificationOrchestratorService) {}

  @Get()
  getHello(): string {
    return this.notificationOrchestratorService.getHello();
  }
}
