import { Injectable, Logger } from '@nestjs/common';
import { RabbitmqPublisherService } from '@app/messaging';
import { ConfigService } from '@nestjs/config';
import { initializeApp, apps, credential } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

@Injectable()
export class PushWorkerService {
  private readonly logger = new Logger(PushWorkerService.name);
  private initialized = false;

  constructor(
    private readonly rabbitmqPublisher: RabbitmqPublisherService,
    private readonly configService: ConfigService,
  ) {
    const projectId = this.configService.get<string>('FIREBASE_PROJECT_ID');
    const clientEmail = this.configService.get<string>('FIREBASE_CLIENT_EMAIL');
    const privateKey = this.configService.get<string>('FIREBASE_PRIVATE_KEY')?.replace(/\\n/g, '\n');

    if (projectId && clientEmail && privateKey) {
      if (!apps().length) {
        initializeApp({
          credential: credential.cert({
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

  async sendPush(data: any) {
    const { notificationId, contact, subject, body } = data;
    this.logger.log(`Sending Push Notification to FCM token ${contact.fcmToken}...`);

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
      await this.rabbitmqPublisher.publishStatusUpdate(notificationId, 'SENT');
    } catch (error: any) {
      this.logger.error(`Failed to send Push: ${error.message}`);
      throw error;
    }
  }
}
