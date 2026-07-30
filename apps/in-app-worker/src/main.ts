import { NestFactory } from '@nestjs/core';
import { InAppWorkerModule } from './in-app-worker.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { RMQ_URL, QUEUES, GlobalRpcExceptionFilter } from '@app/messaging';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    InAppWorkerModule,
    {
      transport: Transport.RMQ,
      options: {
        urls: [RMQ_URL],
        queue: QUEUES.IN_APP,
        queueOptions: {
          durable: true,
          arguments: {
            'x-max-priority': 10,
            'x-dead-letter-exchange': '',
            'x-dead-letter-routing-key': QUEUES.DLQ,
          },
        },
      },
    },
  );
  app.useGlobalFilters(new GlobalRpcExceptionFilter());
  await app.listen();
  console.log('In-App Worker Microservice is listening...');
}
bootstrap();
