import { Injectable } from '@nestjs/common';

@Injectable()
export class NotificationOrchestratorService {
  getHello(): string {
    return 'Hello World!';
  }
}
