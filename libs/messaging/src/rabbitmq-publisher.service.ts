import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import * as amqp from 'amqp-connection-manager';
import { RMQ_URL, EXCHANGES, QUEUES } from './constants';

@Injectable()
export class RabbitmqPublisherService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitmqPublisherService.name);
  private connection!: amqp.AmqpConnectionManager;
  private channelWrapper!: amqp.ChannelWrapper;

  async onModuleInit() {
    this.connection = amqp.connect([RMQ_URL]);

    this.channelWrapper = this.connection.createChannel({
      setup: async (channel: amqp.Channel) => {
        // 1. Assert Dead Letter Queue
        await channel.assertQueue(QUEUES.DLQ, { durable: true });

        await channel.assertQueue(QUEUES.INCOMING_NOTIFICATIONS, {
          durable: true,
          arguments: {
            'x-max-priority': 10,
            'x-dead-letter-exchange': '',
            'x-dead-letter-routing-key': QUEUES.DLQ,
          },
        });

        // 2. Assert Delayed Notifications Exchange & Bindings
        await channel.assertExchange(
          EXCHANGES.DELAYED_NOTIFICATIONS,
          'x-delayed-message',
          {
            durable: true,
            arguments: { 'x-delayed-type': 'direct' },
          },
        );
        await channel.bindQueue(
          QUEUES.INCOMING_NOTIFICATIONS,
          EXCHANGES.DELAYED_NOTIFICATIONS,
          'notification.process',
        );

        // Create the progress queue and bind the status update to it
        await channel.assertQueue(QUEUES.PROGRESS, {
          durable: true,
          arguments: {
            'x-dead-letter-exchange': '',
            'x-dead-letter-routing-key': QUEUES.DLQ,
          },
        });

        await channel.bindQueue(
          QUEUES.PROGRESS,
          EXCHANGES.DELAYED_NOTIFICATIONS,
          'notification.status.update',
        );

        // Bind channel queues to the delayed exchange so they can receive retries
        const channelKeys = [
          { name: QUEUES.EMAIL, key: 'channel.email' },
          { name: QUEUES.SMS, key: 'channel.sms' },
          { name: QUEUES.WHATSAPP, key: 'channel.whatsapp' },
          { name: QUEUES.PUSH, key: 'channel.push' },
          { name: QUEUES.IN_APP, key: 'channel.inapp' },
        ];

        for (const ch of channelKeys) {
          await channel.bindQueue(
            ch.name,
            EXCHANGES.DELAYED_NOTIFICATIONS,
            ch.key,
          );
        }

        // 3. Assert Channel Dispatch Topic Exchange
        await channel.assertExchange(EXCHANGES.CHANNEL_DISPATCH, 'topic', {
          durable: true,
        });

        // 4. Assert and Bind all Channel Queues to the Topic Exchange
        const channels = [
          { name: QUEUES.EMAIL, key: 'channel.email' },
          { name: QUEUES.SMS, key: 'channel.sms' },
          { name: QUEUES.WHATSAPP, key: 'channel.whatsapp' },
          { name: QUEUES.PUSH, key: 'channel.push' },
          { name: QUEUES.IN_APP, key: 'channel.inapp' },
        ];

        for (const ch of channels) {
          // Use DLQ for these queues too!
          await channel.assertQueue(ch.name, {
            durable: true,
            arguments: {
              'x-max-priority': 10,
              'x-dead-letter-exchange': '',
              'x-dead-letter-routing-key': QUEUES.DLQ,
            },
          });
          await channel.bindQueue(ch.name, EXCHANGES.CHANNEL_DISPATCH, ch.key);
        }
      },
    });

    this.connection.on('connect', () =>
      this.logger.log('Connected to RabbitMQ (Publisher)'),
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
   * Publishes a message to the delayed exchange.
   */
  async scheduleNotification<T>(
    routingKey: string,
    payload: T,
    delayMs: number,
    priority?: number,
  ) {
    const headers: Record<string, unknown> = { 'x-delay': delayMs };
    const options: any = { headers };
    if (priority !== undefined) options.priority = priority;

    const nestjsPayload = {
      pattern: routingKey,
      data: payload,
    };

    return this.channelWrapper.publish(
      EXCHANGES.DELAYED_NOTIFICATIONS,
      routingKey,
      Buffer.from(JSON.stringify(nestjsPayload)),
      options,
    );
  }

  /**
   * Publishes a message to the channel dispatch Topic exchange.
   */
  async dispatchToChannel<T>(
    routingKey: string,
    payload: T,
    priority?: number,
  ) {
    const options: any = {};
    if (priority !== undefined) options.priority = priority;

    const nestjsPayload = {
      pattern: routingKey,
      data: payload,
    };

    return this.channelWrapper.publish(
      EXCHANGES.CHANNEL_DISPATCH,
      routingKey,
      Buffer.from(JSON.stringify(nestjsPayload)),
      options,
    );
  }

  /**
   * Publishes a status update back to the orchestrator.
   */
  async publishStatusUpdate(
    notificationId: string,
    channel: string,
    status: 'SENT' | 'FAILED',
    errorMsg?: string,
  ) {
    const nestjsPayload = {
      pattern: 'notification.status.update',
      data: { notificationId, channel, status, error: errorMsg },
    };

    return this.channelWrapper.publish(
      EXCHANGES.DELAYED_NOTIFICATIONS,
      'notification.status.update',
      Buffer.from(JSON.stringify(nestjsPayload)),
    );
  }
}
