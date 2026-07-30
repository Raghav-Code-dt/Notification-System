import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { NOTIFICATION_RMQ_CLIENT, RMQ_URL, QUEUES } from './constants';
import { MessagingService } from './messaging.service';
import { RabbitmqPublisherService } from './rabbitmq-publisher.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: NOTIFICATION_RMQ_CLIENT,
        transport: Transport.RMQ,
        options: {
          urls: [RMQ_URL],
          queue: QUEUES.INCOMING_NOTIFICATIONS,
          queueOptions: {
            durable: true,
            arguments: {
              'x-max-priority': 10,
              'x-dead-letter-exchange': '', // Route directly to queue
              'x-dead-letter-routing-key': QUEUES.DLQ, // Target DLQ
            },
          },
        },
      },
    ]),
  ],
  providers: [MessagingService, RabbitmqPublisherService],
  exports: [ClientsModule, MessagingService, RabbitmqPublisherService],
})
export class MessagingModule {}
