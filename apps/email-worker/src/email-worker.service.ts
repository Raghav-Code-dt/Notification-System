import { Injectable, Logger } from '@nestjs/common';
import {
  RabbitmqPublisherService,
  NotificationJobPayload,
} from '@app/messaging';
import { Resend } from 'resend';

@Injectable()
export class EmailWorkerService {
  private readonly logger = new Logger(EmailWorkerService.name);
  private readonly MAX_RETRIES = 5;
  private readonly resend: Resend;

  constructor(private readonly rabbitmqPublisher: RabbitmqPublisherService) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error('RESEND_API_KEY environment variable is not set');
    }
    this.resend = new Resend(apiKey);
  }

  async sendEmail(data: NotificationJobPayload) {
    const {
      notificationId,
      contact,
      subject,
      body,
      priority,
      retryCount = 0,
    } = data;

    try {
      if (!contact.email) {
        throw new Error('No email address provided');
      }

      this.logger.log(
        `[ATTEMPT ${retryCount + 1}] Sending email to ${contact.email}...`,
      );

      const { data: resendData, error } = await this.resend.emails.send({
        from: process.env.MAIL_FROM || 'onboarding@resend.dev',
        to: contact.email,
        subject: subject || 'New Notification',
        html: body,
      });

      if (error) {
        // This throw triggers the catch block below and starts the Exponential Backoff
        throw new Error(error.message);
      }

      this.logger.log(
        `Email successfully sent to ${contact.email} (Resend ID: ${resendData?.id})`,
      );

      // Update Database Status via Message
      await this.rabbitmqPublisher.publishStatusUpdate(
        notificationId,
        'email',
        'SENT',
      );
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      this.logger.error(
        `Failed to send email for ${notificationId}: ${errorMessage}`,
      );

      if (retryCount < this.MAX_RETRIES) {
        // EXPONENTIAL BACKOFF: 2s, 4s, 8s, 16s, 32s
        const backoffMs = Math.pow(2, retryCount + 1) * 1000;

        this.logger.warn(`Scheduling retry in ${backoffMs}ms...`);

        const retryPayload = {
          ...data,
          retryCount: retryCount + 1,
        };

        // Publish back to Delayed Exchange
        await this.rabbitmqPublisher.scheduleNotification(
          'channel.email',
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
          'email',
          'FAILED',
          errorMessage,
        );
      }
    }
  }
}
