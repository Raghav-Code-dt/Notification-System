import { NestFactory } from '@nestjs/core';
import { NotificationProgressServiceModule } from './notification-progress-service.module';

async function bootstrap() {
  const app = await NestFactory.create(NotificationProgressServiceModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
