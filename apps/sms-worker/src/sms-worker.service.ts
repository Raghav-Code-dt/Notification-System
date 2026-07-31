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
    const { notificationId, contact, body } = data;
    this.logger.log(`Sending SMS to ${contact.phoneNumber}...`);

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
      await this.rabbitmqPublisher.publishStatusUpdate(notificationId, 'SENT');
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to send SMS: ${errorMessage}`);
      throw error; // Let the RpcExceptionFilter catch and dead-letter/retry this
    }
  }
}
