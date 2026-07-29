import { Module } from '@nestjs/common';
import { SmsWorkerController } from './sms-worker.controller';
import { SmsWorkerService } from './sms-worker.service';

@Module({
  imports: [],
  controllers: [SmsWorkerController],
  providers: [SmsWorkerService],
})
export class SmsWorkerModule {}
