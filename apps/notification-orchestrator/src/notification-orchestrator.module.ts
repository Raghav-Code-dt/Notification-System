import { Module } from '@nestjs/common';
import { NotificationOrchestratorController } from './notification-orchestrator.controller';
import { NotificationOrchestratorService } from './notification-orchestrator.service';

@Module({
  imports: [],
  controllers: [NotificationOrchestratorController],
  providers: [NotificationOrchestratorService],
})
export class NotificationOrchestratorModule {}
