import { Module } from '@nestjs/common';
import { SmsWorkerController } from './sms-worker.controller';
import { SmsWorkerService } from './sms-worker.service';
import { MessagingModule } from '@app/messaging';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule.forRoot(), MessagingModule],
  controllers: [SmsWorkerController],
  providers: [SmsWorkerService],
})
export class SmsWorkerModule {}
