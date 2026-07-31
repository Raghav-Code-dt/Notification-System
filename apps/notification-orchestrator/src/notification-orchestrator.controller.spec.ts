import { Test, TestingModule } from '@nestjs/testing';
import { NotificationOrchestratorController } from './notification-orchestrator.controller';
import { NotificationOrchestratorService } from './notification-orchestrator.service';

describe('NotificationOrchestratorController', () => {
  let notificationOrchestratorController: NotificationOrchestratorController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [NotificationOrchestratorController],
      providers: [NotificationOrchestratorService],
    }).compile();

    notificationOrchestratorController =
      app.get<NotificationOrchestratorController>(
        NotificationOrchestratorController,
      );
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(notificationOrchestratorController.getHello()).toBe(
        'Hello World!',
      );
    });
  });
});
