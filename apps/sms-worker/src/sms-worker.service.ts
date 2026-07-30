import { Injectable, Logger } from '@nestjs/common';
import { RabbitmqPublisherService } from '@app/messaging';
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

  async sendSms(data: any) {
    const { notificationId, contact, body } = data;
    this.logger.log(`Sending SMS to ${contact.phoneNumber}...`);

    try {
      if (this.twilioClient) {
        await this.twilioClient.messages.create({
          body: body,
          from: this.configService.get<string>('TWILIO_PHONE_NUMBER'),
          to: contact.phoneNumber,
        });
      }
      this.logger.log(`SMS Sent: ${body}`);
      await this.rabbitmqPublisher.publishStatusUpdate(notificationId, 'SENT');
    } catch (error) {
      this.logger.error(`Failed to send SMS: ${error.message}`);
      throw error; // Let the RpcExceptionFilter catch and dead-letter/retry this
    }
  }
}
