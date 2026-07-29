import { NestFactory } from '@nestjs/core';
import { NotificationOrchestratorModule } from './notification-orchestrator.module';

async function bootstrap() {
  const app = await NestFactory.create(NotificationOrchestratorModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
