import { Injectable, Logger } from '@nestjs/common';
import { RabbitmqPublisherService } from '@app/messaging';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class WhatsappWorkerService {
  private readonly logger = new Logger(WhatsappWorkerService.name);
  private readonly apiUrl: string | undefined;
  private readonly token: string | undefined;

  constructor(
    private readonly rabbitmqPublisher: RabbitmqPublisherService,
    private readonly configService: ConfigService,
  ) {
    const phoneNumberId = this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID');
    this.token = this.configService.get<string>('WHATSAPP_CLOUD_TOKEN');
    
    if (phoneNumberId && this.token) {
      this.apiUrl = `https://graph.facebook.com/v17.0/${phoneNumberId}/messages`;
    } else {
      this.logger.warn('WhatsApp Cloud credentials not found. Running in mock mode.');
    }
  }

  async sendWhatsapp(data: any) {
    const { notificationId, contact, body } = data;
    const to = contact.phoneNumber;
    
    this.logger.log(`Sending WhatsApp message to ${to}...`);

    try {
      if (this.apiUrl && this.token) {
        const response = await fetch(this.apiUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: to,
            type: 'text',
            text: { body: body },
          }),
        });

        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error?.message || 'Unknown WhatsApp API error');
        }
      }
      this.logger.log(`WhatsApp Sent: ${body}`);
      await this.rabbitmqPublisher.publishStatusUpdate(notificationId, 'SENT');
    } catch (error) {
      this.logger.error(`Failed to send WhatsApp: ${error.message}`);
      throw error;
    }
  }
}
