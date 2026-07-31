import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import * as amqp from 'amqp-connection-manager';
import { RMQ_URL, EXCHANGES, QUEUES } from './constants';

@Injectable()
export class SchedulingPublisherService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(SchedulingPublisherService.name);
  private connection!: amqp.AmqpConnectionManager;
  private channelWrapper!: amqp.ChannelWrapper;

  async onModuleInit() {
    this.connection = amqp.connect([RMQ_URL]);

    this.channelWrapper = this.connection.createChannel({
      setup: (channel: amqp.Channel) => {
        return channel
          .assertExchange(
            EXCHANGES.DELAYED_NOTIFICATIONS,
            'x-delayed-message',
            {
              durable: true,
              arguments: { 'x-delayed-type': 'direct' },
            },
          )
          .then(() => {
            return channel.bindQueue(
              QUEUES.INCOMING_NOTIFICATIONS,
              EXCHANGES.DELAYED_NOTIFICATIONS,
              'notification.route',
            );
          });
      },
    });

    this.connection.on('connect', () =>
      this.logger.log('Connected to RabbitMQ for Scheduling'),
    );
    this.connection.on('disconnect', (err) =>
      this.logger.error('Disconnected from RabbitMQ', err),
    );
  }

  async onModuleDestroy() {
    await this.channelWrapper?.close();
    await this.connection?.close();
  }

  /**
   * Publishes a message to the delayed exchange with the x-delay header, and optional priority.
   */
  async scheduleNotification<T>(
    payload: T,
    delayMs: number,
    priority?: number,
  ) {
    const headers: Record<string, unknown> = { 'x-delay': delayMs };
    const options: amqp.Options.Publish = { headers };
    if (priority !== undefined) {
      options.priority = priority;
    }

    return this.channelWrapper.publish(
      EXCHANGES.DELAYED_NOTIFICATIONS,
      'notification.route',
      Buffer.from(JSON.stringify(payload)),
      options,
    );
  }
}
