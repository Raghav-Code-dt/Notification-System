import { Injectable, Logger } from '@nestjs/common';
import {
  RabbitmqPublisherService,
  NotificationJobPayload,
} from '@app/messaging';
import { ConfigService } from '@nestjs/config';
import { Twilio } from 'twilio';

@Injectable()
export class SmsWorkerService {
  private readonly logger = new Logger(SmsWorkerService.name);
  private readonly MAX_RETRIES = 5;
  private twilioClient: Twilio;

  constructor(
    private readonly rabbitmqPublisher: RabbitmqPublisherService,
    private readonly configService: ConfigService,
  ) {
    const accountSid = this.configService.get<string>('TWILIO_ACCOUNT_SID');
    const authToken = this.configService.get<string>('TWILIO_AUTH_TOKEN');
    if (accountSid && authToken) {
      this.twilioClient = new Twilio(accountSid, authToken);
    } else {
      this.logger.warn('Twilio credentials not found. Running in mock mode.');
    }
  }

  async sendSms(data: NotificationJobPayload) {
    const { notificationId, contact, body, priority, retryCount = 0 } = data;
    this.logger.log(
      `[ATTEMPT ${retryCount + 1}] Sending SMS to ${contact.phoneNumber}...`,
    );

    try {
      if (this.twilioClient) {
        if (!contact.phoneNumber) {
          throw new Error('Phone number missing');
        }
        await this.twilioClient.messages.create({
          body: body,
          from: this.configService.get<string>('TWILIO_PHONE_NUMBER'),
          to: contact.phoneNumber,
        });
      }
      this.logger.log(`SMS Sent: ${body}`);
      await this.rabbitmqPublisher.publishStatusUpdate(
        notificationId,
        'sms',
        'SENT',
      );
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      this.logger.error(
        `Failed to send SMS for ${notificationId}: ${errorMessage}`,
      );

      if (retryCount < this.MAX_RETRIES) {
        const backoffMs = Math.pow(2, retryCount + 1) * 1000;
        this.logger.warn(`Scheduling retry in ${backoffMs}ms...`);
        const retryPayload = { ...data, retryCount: retryCount + 1 };
        await this.rabbitmqPublisher.scheduleNotification(
          'channel.sms',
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
          'sms',
          'FAILED',
          errorMessage,
        );
      }
    }
  }
}
