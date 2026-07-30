import { Module } from '@nestjs/common';
import { InAppWorkerController } from './in-app-worker.controller';
import { InAppWorkerService } from './in-app-worker.service';
import { MessagingModule } from '@app/messaging';

@Module({
  imports: [MessagingModule],
  controllers: [InAppWorkerController],
  providers: [InAppWorkerService],
})
export class InAppWorkerModule {}
