import { NestFactory } from '@nestjs/core';
import { WhatsappWorkerModule } from './whatsapp-worker.module';

async function bootstrap() {
  const app = await NestFactory.create(WhatsappWorkerModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
