import { Test, TestingModule } from '@nestjs/testing';
import { InAppWorkerController } from './in-app-worker.controller';
import { InAppWorkerService } from './in-app-worker.service';

describe('InAppWorkerController', () => {
  let inAppWorkerController: InAppWorkerController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [InAppWorkerController],
      providers: [InAppWorkerService],
    }).compile();

    inAppWorkerController = app.get<InAppWorkerController>(
      InAppWorkerController,
    );
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(inAppWorkerController.getHello()).toBe('Hello World!');
    });
  });
});
