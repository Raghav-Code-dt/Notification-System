import { Module } from '@nestjs/common';
import { PushWorkerController } from './push-worker.controller';
import { PushWorkerService } from './push-worker.service';

@Module({
  imports: [],
  controllers: [PushWorkerController],
  providers: [PushWorkerService],
})
export class PushWorkerModule {}
