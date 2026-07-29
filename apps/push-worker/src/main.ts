import { NestFactory } from '@nestjs/core';
import { PushWorkerModule } from './push-worker.module';

async function bootstrap() {
  const app = await NestFactory.create(PushWorkerModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
