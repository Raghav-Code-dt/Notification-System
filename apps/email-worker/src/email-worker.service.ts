import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '@app/database';
import { RabbitmqPublisherService } from '@app/messaging';

@Injectable()
export class EmailWorkerService {
  private readonly logger = new Logger(EmailWorkerService.name);
  private readonly MAX_RETRIES = 5;

  constructor(
    private readonly db: DatabaseService,
    private readonly rabbitmqPublisher: RabbitmqPublisherService,
  ) {}

  async sendEmail(data: any) {
    const { notificationId, contact, subject, body, priority, retryCount = 0 } = data;

    try {
      if (!contact.email) {
        throw new Error('No email address provided');
      }

      this.logger.log(`[ATTEMPT ${retryCount + 1}] Sending email to ${contact.email}...`);

      // MOCK THIRD-PARTY API CALL (e.g. Resend, SendGrid, AWS SES)
      // Simulate a random failure 30% of the time to test our retry logic!
      const isSimulatedFailure = Math.random() < 0.3;
      if (isSimulatedFailure) {
        throw new Error('Simulated Third-Party API Timeout');
      }

      // If we reach here, the simulated API call succeeded!
      this.logger.log(`Email successfully sent to ${contact.email}`);
      
      // Update Database Status
      await this.db.notification.update({
        where: { id: notificationId },
        data: { status: 'SENT', sentAt: new Date() },
      });

    } catch (error: any) {
      this.logger.error(`Failed to send email for ${notificationId}: ${error.message}`);

      if (retryCount < this.MAX_RETRIES) {
        // EXPONENTIAL BACKOFF: 2s, 4s, 8s, 16s, 32s
        const backoffMs = Math.pow(2, retryCount + 1) * 1000;
        
        this.logger.warn(`Scheduling retry in ${backoffMs}ms...`);
        
        const retryPayload = {
          ...data,
          retryCount: retryCount + 1,
        };

        // Publish back to Delayed Exchange
        // After 'backoffMs', it will drop back into the orchestrator/incoming queue
        // which will route it back here instantly. Wait! If we put it in incoming_notifications, 
        // the Orchestrator will process it again. Is that what we want?
        // Actually, we could schedule it directly to 'channel.email' by modifying our schedule function,
        // but for now, sending it to the Orchestrator is perfectly fine (it will just re-evaluate preferences).
        
        await this.rabbitmqPublisher.scheduleNotification(retryPayload, backoffMs, priority);
      } else {
        this.logger.error(`Max retries reached for ${notificationId}. Marking as FAILED.`);
        await this.db.notification.update({
          where: { id: notificationId },
          data: { status: 'FAILED' },
        });
      }
    }
  }
}
