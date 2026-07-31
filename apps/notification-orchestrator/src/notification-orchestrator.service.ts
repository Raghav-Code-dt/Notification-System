import { Injectable, Inject, Logger } from '@nestjs/common';
import { ClientProxy, RmqRecordBuilder } from '@nestjs/microservices';
import { DatabaseService } from '@app/database';
import {
  RabbitmqPublisherService,
  NOTIFICATION_RMQ_CLIENT,
  ProcessNotificationPayload,
  ProcessBroadcastPayload,
} from '@app/messaging';

@Injectable()
export class NotificationOrchestratorService {
  private readonly logger = new Logger(NotificationOrchestratorService.name);

  constructor(
    private readonly db: DatabaseService,
    private readonly rabbitmqPublisher: RabbitmqPublisherService,
    @Inject(NOTIFICATION_RMQ_CLIENT) private readonly rmqClient: ClientProxy, // For True Fan-Out
  ) {}

  // Strongly-typed payload for single notification processing
  async processNotification(data: ProcessNotificationPayload) {
    const { notificationId, userId, templateId, payload, priority, channels } =
      data;

    const user = await this.db.user.findUnique({ where: { id: userId } });
    const template = await this.db.template.findUnique({
      where: { id: templateId },
    });

    if (!user || !template) {
      this.logger.error(
        `Failed to process ${notificationId}: User or Template missing.`,
      );
      await this.db.notification.update({
        where: { id: notificationId },
        data: { status: 'FAILED' },
      });
      return;
    }

    let compiledBody = template.body;
    let compiledSubject = template.subject || '';
    if (payload) {
      for (const [key, value] of Object.entries(payload)) {
        const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'gi');
        compiledBody = compiledBody.replace(regex, String(value));
        compiledSubject = compiledSubject.replace(regex, String(value));
      }
    }

    const preferences = (user.notPreferred ?? {}) as Record<string, boolean>;
    const dispatchPayload = {
      notificationId,
      userId: user.id,
      body: compiledBody,
      subject: compiledSubject,
      contact: {
        email: user.email,
        phoneNumber: user.phoneNumber,
        fcmToken: user.fcmToken,
        whatsappCloudToken: user.whatsappCloudToken,
      },
    };

    // Dispatch via Topic Exchange! No more direct coupling to specific queues!
    const publishPromises: Array<Promise<any>> = [];

    // If channels array is provided and not empty, we only send to those channels
    const targetChannels = channels && channels.length > 0 ? channels : null;
    const shouldSend = (channelName: string) =>
      !targetChannels || targetChannels.includes(channelName);

    if (shouldSend('email') && !preferences.email && user.email) {
      publishPromises.push(
        this.rabbitmqPublisher.dispatchToChannel(
          'channel.email',
          dispatchPayload,
          priority ?? undefined,
        ),
      );
    }
    if (shouldSend('sms') && !preferences.sms && user.phoneNumber) {
      publishPromises.push(
        this.rabbitmqPublisher.dispatchToChannel(
          'channel.sms',
          dispatchPayload,
          priority ?? undefined,
        ),
      );
    }
    if (
      shouldSend('whatsapp') &&
      !preferences.whatsapp &&
      user.whatsappCloudToken
    ) {
      publishPromises.push(
        this.rabbitmqPublisher.dispatchToChannel(
          'channel.whatsapp',
          dispatchPayload,
          priority ?? undefined,
        ),
      );
    }
    if (shouldSend('push') && !preferences.push && user.fcmToken) {
      publishPromises.push(
        this.rabbitmqPublisher.dispatchToChannel(
          'channel.push',
          dispatchPayload,
          priority ?? undefined,
        ),
      );
    }
    if (shouldSend('inapp') && !preferences.inApp) {
      publishPromises.push(
        this.rabbitmqPublisher.dispatchToChannel(
          'channel.inapp',
          dispatchPayload,
          priority ?? undefined,
        ),
      );
    }

    await Promise.all(publishPromises);
    this.logger.log(`Successfully dispatched notification ${notificationId}`);
  }

  // Strongly-typed payload for broadcast processing
  async processBroadcast(data: ProcessBroadcastPayload) {
    const { templateId, payload, priority } = data;
    this.logger.log(`Starting massive fan-out for template: ${templateId}`);

    const batchSize = 500;
    let cursor: string | null = null;
    let hasMore = true;

    while (hasMore) {
      const users = await this.db.user.findMany({
        take: batchSize,
        skip: cursor ? 1 : 0,
        cursor: cursor ? { id: cursor } : undefined,
        orderBy: { id: 'asc' },
      });

      if (users.length === 0) {
        hasMore = false;
        break;
      }
      cursor = users[users.length - 1].id;

      const createdNotifications = await this.db.$transaction(
        users.map((u) =>
          this.db.notification.create({
            data: { userId: u.id, templateId, status: 'PENDING' },
          }),
        ),
      );

      // TRUE FAN-OUT: Publish back to RMQ! This allows infinite horizontal scaling of Orchestrator Pods
      for (const notif of createdNotifications) {
        const recordPayload = {
          notificationId: notif.id,
          userId: notif.userId,
          templateId,
          payload,
        };

        const record = new RmqRecordBuilder(recordPayload)
          .setOptions({ priority: priority || 0 })
          .build();

        this.rmqClient.emit('notification.process', record);
      }

      this.logger.log(
        `Fanned out batch of ${users.length} broadcast notifications to queue.`,
      );
    }
    this.logger.log(`Finished massive broadcast fan-out.`);
  }

  async updateNotificationStatus(
    notificationId: string,
    status: 'PENDING' | 'SENT' | 'FAILED' | 'READ',
    error?: string,
  ) {
    if (error) {
      this.logger.error(`Status update FAILED for ${notificationId}: ${error}`);
    } else {
      this.logger.log(`Status update ${status} for ${notificationId}`);
    }

    try {
      await this.db.notification.update({
        where: { id: notificationId },
        data: {
          status: status,
          sentAt: status === 'SENT' ? new Date() : undefined,
          readAt: status === 'READ' ? new Date() : undefined,
        },
      });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      this.logger.error(
        `Failed to update DB for notification ${notificationId}: ${errorMessage}`,
      );
    }
  }
}
