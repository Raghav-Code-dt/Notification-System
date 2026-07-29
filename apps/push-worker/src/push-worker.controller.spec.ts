import { Test, TestingModule } from '@nestjs/testing';
import { PushWorkerController } from './push-worker.controller';
import { PushWorkerService } from './push-worker.service';

describe('PushWorkerController', () => {
  let pushWorkerController: PushWorkerController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [PushWorkerController],
      providers: [PushWorkerService],
    }).compile();

    pushWorkerController = app.get<PushWorkerController>(PushWorkerController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(pushWorkerController.getHello()).toBe('Hello World!');
    });
  });
});
