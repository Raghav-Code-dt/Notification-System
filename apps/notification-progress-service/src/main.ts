import { NestFactory } from '@nestjs/core';
import { NotificationProgressServiceModule } from './notification-progress-service.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { QUEUES, RMQ_URL, GlobalRpcExceptionFilter } from '@app/messaging';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    NotificationProgressServiceModule,
    {
      transport: Transport.RMQ,
      options: {
        urls: [RMQ_URL],
        queue: QUEUES.PROGRESS,
        queueOptions: {
          durable: true,
          arguments: {
            'x-dead-letter-exchange': '',
            'x-dead-letter-routing-key': QUEUES.DLQ,
          },
        },
      },
    },
  );
  app.useGlobalFilters(new GlobalRpcExceptionFilter());
  await app.listen();
  console.log('Notification Progress Microservice is listening...');
}
bootstrap();
