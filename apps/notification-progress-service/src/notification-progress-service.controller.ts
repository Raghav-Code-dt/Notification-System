import { Controller, Get } from '@nestjs/common';
import { NotificationProgressServiceService } from './notification-progress-service.service';

@Controller()
export class NotificationProgressServiceController {
  constructor(
    private readonly notificationProgressServiceService: NotificationProgressServiceService,
  ) {}

  @Get()
  getHello(): string {
    return this.notificationProgressServiceService.getHello();
  }
}
