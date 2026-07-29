import { Injectable } from '@nestjs/common';

@Injectable()
export class SmsWorkerService {
  getHello(): string {
    return 'Hello World!';
  }
}
