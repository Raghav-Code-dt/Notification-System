import { Injectable } from '@nestjs/common';

@Injectable()
export class WhatsappWorkerService {
  getHello(): string {
    return 'Hello World!';
  }
}
