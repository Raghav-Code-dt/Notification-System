import { Module } from '@nestjs/common';
import { WhatsappWorkerController } from './whatsapp-worker.controller';
import { WhatsappWorkerService } from './whatsapp-worker.service';
import { MessagingModule } from '@app/messaging';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule.forRoot(), MessagingModule],
  controllers: [WhatsappWorkerController],
  providers: [WhatsappWorkerService],
})
export class WhatsappWorkerModule {}
