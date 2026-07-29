import { NestFactory } from '@nestjs/core';
import { EmailWorkerModule } from './email-worker.module';

async function bootstrap() {
  const app = await NestFactory.create(EmailWorkerModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
