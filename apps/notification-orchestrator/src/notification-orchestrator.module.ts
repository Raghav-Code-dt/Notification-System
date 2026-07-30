import { Module } from '@nestjs/common';
import { NotificationOrchestratorController } from './notification-orchestrator.controller';
import { NotificationOrchestratorService } from './notification-orchestrator.service';
import { DatabaseModule } from '@app/database';
import { MessagingModule } from '@app/messaging';

@Module({
  imports: [DatabaseModule, MessagingModule],
  controllers: [NotificationOrchestratorController],
  providers: [NotificationOrchestratorService],
})
export class NotificationOrchestratorModule {}
