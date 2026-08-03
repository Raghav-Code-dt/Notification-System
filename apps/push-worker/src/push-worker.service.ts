import { Injectable, Logger } from '@nestjs/common';
import {
  RabbitmqPublisherService,
  NotificationJobPayload,
} from '@app/messaging';
import { ConfigService } from '@nestjs/config';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

@Injectable()
export class PushWorkerService {
  private readonly logger = new Logger(PushWorkerService.name);
  private readonly MAX_RETRIES = 5;
  private initialized = false;

  constructor(
    private readonly rabbitmqPublisher: RabbitmqPublisherService,
    private readonly configService: ConfigService,
  ) {
    const projectId = this.configService.get<string>('FIREBASE_PROJECT_ID');
    const clientEmail = this.configService.get<string>('FIREBASE_CLIENT_EMAIL');
    const privateKey = this.configService
      .get<string>('FIREBASE_PRIVATE_KEY')
      ?.replace(/\\n/g, '\n');

    if (projectId && clientEmail && privateKey) {
      if (!getApps().length) {
        initializeApp({
          credential: cert({
            projectId,
            clientEmail,
            privateKey,
          }),
        });
      }
      this.initialized = true;
    } else {
      this.logger.warn('Firebase credentials not found. Running in mock mode.');
    }
  }

  async sendPush(data: NotificationJobPayload) {
    const {
      notificationId,
      contact,
      subject,
      body,
      priority,
      retryCount = 0,
    } = data;
    this.logger.log(
      `[ATTEMPT ${retryCount + 1}] Sending Push Notification to FCM token ${contact.fcmToken}...`,
    );

    try {
      if (this.initialized && contact.fcmToken) {
        await getMessaging().send({
          token: contact.fcmToken,
          notification: {
            title: subject || 'New Notification',
            body: body,
          },
        });
      }
      this.logger.log(`Push Sent: ${body}`);
      await this.rabbitmqPublisher.publishStatusUpdate(
        notificationId,
        'push',
        'SENT',
      );
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      this.logger.error(
        `Failed to send Push for ${notificationId}: ${errorMessage}`,
      );

      if (retryCount < this.MAX_RETRIES) {
        const backoffMs = Math.pow(2, retryCount + 1) * 1000;
        this.logger.warn(`Scheduling retry in ${backoffMs}ms...`);
        const retryPayload = { ...data, retryCount: retryCount + 1 };
        await this.rabbitmqPublisher.scheduleNotification(
          'channel.push',
          retryPayload,
          backoffMs,
          priority,
        );
      } else {
        this.logger.error(
          `Max retries reached for ${notificationId}. Marking as FAILED.`,
        );
        await this.rabbitmqPublisher.publishStatusUpdate(
          notificationId,
          'push',
          'FAILED',
          errorMessage,
        );
      }
    }
  }
}
