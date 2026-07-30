import { Module } from '@nestjs/common';
import { EmailWorkerController } from './email-worker.controller';
import { EmailWorkerService } from './email-worker.service';
import { ConfigModule } from '@nestjs/config';
import { MessagingModule } from '@app/messaging';

@Module({
  imports: [
    MessagingModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  controllers: [EmailWorkerController],
  providers: [EmailWorkerService],
})
export class EmailWorkerModule {}
