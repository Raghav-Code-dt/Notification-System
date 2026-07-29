import { Module } from '@nestjs/common';
import { InAppWorkerController } from './in-app-worker.controller';
import { InAppWorkerService } from './in-app-worker.service';

@Module({
  imports: [],
  controllers: [InAppWorkerController],
  providers: [InAppWorkerService],
})
export class InAppWorkerModule {}
