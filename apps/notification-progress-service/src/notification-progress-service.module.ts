import { Module } from '@nestjs/common';
import { NotificationProgressServiceController } from './notification-progress-service.controller';
import { NotificationProgressServiceService } from './notification-progress-service.service';

@Module({
  imports: [],
  controllers: [NotificationProgressServiceController],
  providers: [NotificationProgressServiceService],
})
export class NotificationProgressServiceModule {}
