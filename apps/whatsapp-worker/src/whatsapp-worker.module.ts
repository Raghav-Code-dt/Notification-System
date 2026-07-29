import { Module } from '@nestjs/common';
import { WhatsappWorkerController } from './whatsapp-worker.controller';
import { WhatsappWorkerService } from './whatsapp-worker.service';

@Module({
  imports: [],
  controllers: [WhatsappWorkerController],
  providers: [WhatsappWorkerService],
})
export class WhatsappWorkerModule {}
