import { NestFactory } from '@nestjs/core';
import { EmailWorkerModule } from './email-worker.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { RMQ_URL, QUEUES } from '@app/messaging';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    EmailWorkerModule,
    {
      transport: Transport.RMQ,
      options: {
        urls: [RMQ_URL],
        queue: QUEUES.EMAIL,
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
  await app.listen();
  console.log('Email Worker Microservice is listening...');
}
bootstrap();
