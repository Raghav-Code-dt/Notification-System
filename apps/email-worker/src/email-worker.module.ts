import { Module } from '@nestjs/common';
import { EmailWorkerController } from './email-worker.controller';
import { EmailWorkerService } from './email-worker.service';
import { DatabaseModule } from '@app/database';
import { MessagingModule } from '@app/messaging';

@Module({
  imports: [DatabaseModule, MessagingModule],
  controllers: [EmailWorkerController],
  providers: [EmailWorkerService],
})
export class EmailWorkerModule {}
