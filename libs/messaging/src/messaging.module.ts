import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { NOTIFICATION_RMQ_CLIENT, RMQ_URL, QUEUES } from './constants';
import { MessagingService } from './messaging.service';
import { SchedulingPublisherService } from './scheduling-publisher.service';

@Module({
  imports: [
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    ClientsModule.register([
      {
        name: NOTIFICATION_RMQ_CLIENT,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
        transport: Transport.RMQ,
        options: {
          urls: [RMQ_URL],
          queue: QUEUES.INCOMING_NOTIFICATIONS,
          queueOptions: {
            durable: true,
          },
        },
      },
    ]),
  ],
  providers: [MessagingService, SchedulingPublisherService],
  exports: [ClientsModule, MessagingService, SchedulingPublisherService],
})
export class MessagingModule {}
