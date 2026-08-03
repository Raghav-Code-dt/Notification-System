import { Test, TestingModule } from '@nestjs/testing';
import { NotificationProgressServiceController } from './notification-progress-service.controller';
import { NotificationProgressService } from './notification-progress-service.service';

describe('NotificationProgressServiceController', () => {
  let notificationProgressServiceController: NotificationProgressServiceController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [NotificationProgressServiceController],
      providers: [{ provide: NotificationProgressService, useValue: {} }],
    }).compile();

    notificationProgressServiceController =
      app.get<NotificationProgressServiceController>(
        NotificationProgressServiceController,
      );
  });

  describe('root', () => {
    it('should be defined', () => {
      expect(notificationProgressServiceController).toBeDefined();
    });
  });
});
