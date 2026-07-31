import { Test, TestingModule } from '@nestjs/testing';
import { NotificationProgressServiceController } from './notification-progress-service.controller';
import { NotificationProgressServiceService } from './notification-progress-service.service';

describe('NotificationProgressServiceController', () => {
  let notificationProgressServiceController: NotificationProgressServiceController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [NotificationProgressServiceController],
      providers: [NotificationProgressServiceService],
    }).compile();

    notificationProgressServiceController =
      app.get<NotificationProgressServiceController>(
        NotificationProgressServiceController,
      );
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(notificationProgressServiceController.getHello()).toBe(
        'Hello World!',
      );
    });
  });
});
