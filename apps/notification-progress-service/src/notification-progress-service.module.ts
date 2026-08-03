import { Module } from '@nestjs/common';
import { NotificationProgressServiceController } from './notification-progress-service.controller';
import { NotificationProgressService } from './notification-progress-service.service';
import { DatabaseModule } from '@app/database';

@Module({
  imports: [DatabaseModule],
  controllers: [NotificationProgressServiceController],
  providers: [NotificationProgressService],
})
export class NotificationProgressServiceModule {}
