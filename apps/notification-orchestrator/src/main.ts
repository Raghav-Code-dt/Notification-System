import { NestFactory } from '@nestjs/core';
import { NotificationOrchestratorModule } from './notification-orchestrator.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { RMQ_URL, QUEUES } from '@app/messaging';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    NotificationOrchestratorModule,
    {
      transport: Transport.RMQ,
      options: {
        urls: [RMQ_URL],
        queue: QUEUES.INCOMING_NOTIFICATIONS,
        queueOptions: {
          durable: true,
          arguments: {
            'x-max-priority': 10,
          },
        },
      },
    },
  );
  await app.listen();
  console.log('Notification Orchestrator Microservice is listening...');
}
bootstrap();
