import { Injectable } from '@nestjs/common';

@Injectable()
export class InAppWorkerService {
  getHello(): string {
    return 'Hello World!';
  }
}
