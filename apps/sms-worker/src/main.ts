import { NestFactory } from '@nestjs/core';
import { SmsWorkerModule } from './sms-worker.module';

async function bootstrap() {
  const app = await NestFactory.create(SmsWorkerModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
