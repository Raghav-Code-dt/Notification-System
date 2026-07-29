import { Injectable } from '@nestjs/common';

@Injectable()
export class PushWorkerService {
  getHello(): string {
    return 'Hello World!';
  }
}
