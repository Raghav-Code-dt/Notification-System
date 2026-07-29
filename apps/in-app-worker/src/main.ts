import { NestFactory } from '@nestjs/core';
import { InAppWorkerModule } from './in-app-worker.module';

async function bootstrap() {
  const app = await NestFactory.create(InAppWorkerModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
