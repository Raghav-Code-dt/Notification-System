import { Test, TestingModule } from '@nestjs/testing';
import { WhatsappWorkerController } from './whatsapp-worker.controller';
import { WhatsappWorkerService } from './whatsapp-worker.service';

describe('WhatsappWorkerController', () => {
  let whatsappWorkerController: WhatsappWorkerController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [WhatsappWorkerController],
      providers: [WhatsappWorkerService],
    }).compile();

    whatsappWorkerController = app.get<WhatsappWorkerController>(
      WhatsappWorkerController,
    );
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(whatsappWorkerController.getHello()).toBe('Hello World!');
    });
  });
});
