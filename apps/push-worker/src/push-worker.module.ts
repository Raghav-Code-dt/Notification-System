import { Module } from '@nestjs/common';
import { PushWorkerController } from './push-worker.controller';
import { PushWorkerService } from './push-worker.service';
import { MessagingModule } from '@app/messaging';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule.forRoot(), MessagingModule],
  controllers: [PushWorkerController],
  providers: [PushWorkerService],
})
export class PushWorkerModule {}
