import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import * as ampq from 'amqp-connection-manager';
import { RMQ_URL, EXCHANGES, QUEUES } from './constants';

@Injectable()
export class SchedulingPublisherService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(SchedulingPublisherService.name);
  private connection!: ampq.AmqpConnectionManager;
  private channelWrapper!: ampq.ChannelWrapper;

  async onModuleInit() {
    this.connection = ampq.connect([RMQ_URL]);
    
    this.channelWrapper = this.connection.createChannel({
      setup: (channel: any) => {
        // 1. Assert the delayed exchange using the official plugin type
        return channel.assertExchange(EXCHANGES.DELAYED_NOTIFICATIONS, 'x-delayed-message', {
          durable: true,
          arguments: { 'x-delayed-type': 'direct' },
        }).then(() => {
          // 2. Bind the exchange directly to our Orchestrator's incoming queue
          // This way, once the delay expires, it drops right into our standard workflow!
          return channel.bindQueue(QUEUES.INCOMING_NOTIFICATIONS, EXCHANGES.DELAYED_NOTIFICATIONS, 'notification.route');
        });
      },
    });

    this.connection.on('connect', () => {
      this.logger.log('Connected to RabbitMQ for Scheduling');
    });

    this.connection.on('disconnect', (err) => {
      this.logger.error('Disconnected from RabbitMQ', err);
    });
  }

  async onModuleDestroy() {
    await this.channelWrapper?.close();
    await this.connection?.close();
  }

  /**
   * Publishes a message to the delayed exchange with the x-delay header
   * @param payload The notification data
   * @param delayMs The delay in milliseconds
   */
  async scheduleNotification(payload: any, delayMs: number) {
    return this.channelWrapper.publish(
      EXCHANGES.DELAYED_NOTIFICATIONS,
      'notification.route', // matching the bindQueue routing key
      Buffer.from(JSON.stringify(payload)),
      {
        headers: { 'x-delay': delayMs },
      },
    );
  }
}
