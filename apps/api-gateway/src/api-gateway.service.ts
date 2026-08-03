import { Injectable, Inject, Logger, NotFoundException } from '@nestjs/common';
import { ClientProxy, RmqRecordBuilder } from '@nestjs/microservices';
import { randomUUID } from 'crypto';
import {
  NOTIFICATION_RMQ_CLIENT,
  RabbitmqPublisherService,
} from '@app/messaging';
import { DatabaseService } from '@app/database';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { CreateBulkNotificationDto } from './dto/create-bulk.dto';
import { CreateBroadcastDto } from './dto/create-broadcast.dto';

@Injectable()
export class ApiGatewayService {
  private readonly logger = new Logger(ApiGatewayService.name);

  constructor(
    @Inject(NOTIFICATION_RMQ_CLIENT) private readonly rmqClient: ClientProxy,
    private readonly rabbitmqPublisher: RabbitmqPublisherService,
    private readonly db: DatabaseService,
  ) {}

  getHello(): string {
    return `API Gateway is up and running at port 3000`;
  }

  async createNotification(dto: CreateNotificationDto) {
    const notification = await this.db.notification.create({
      data: {
        userId: dto.userId,
        templateId: dto.templateId,
      },
    });

    const payload = {
      notificationId: notification.id,
      userId: dto.userId,
      templateId: dto.templateId,
      payload: dto.payload,
      channels: dto.channels,
    };

    if (dto.delayMs && dto.delayMs > 0) {
      await this.rabbitmqPublisher.scheduleNotification(
        'notification.process',
        payload,
        dto.delayMs,
        dto.priority,
      );
    } else {
      const record = new RmqRecordBuilder(payload)
        .setOptions({ priority: dto.priority || 0 })
        .build();
      this.rmqClient.emit('notification.process', record);
    }

    return {
      success: true,
      notificationId: notification.id,
      status: 'PENDING',
    };
  }

  async createBulkNotification(dto: CreateBulkNotificationDto) {
    const batchId = randomUUID();

    const createdNotifications = await this.db.$transaction(
      dto.userIds.map((userId) =>
        this.db.notification.create({
          data: { userId, templateId: dto.templateId, batchId },
        }),
      ),
    );

    const promises = createdNotifications.map((notif) => {
      const payload = {
        notificationId: notif.id,
        userId: notif.userId,
        templateId: dto.templateId,
        payload: dto.payload,
        channels: dto.channels,
      };

      if (dto.delayMs && dto.delayMs > 0) {
        return this.rabbitmqPublisher.scheduleNotification(
          'notification.process',
          payload,
          dto.delayMs,
          dto.priority,
        );
      } else {
        const record = new RmqRecordBuilder(payload)
          .setOptions({ priority: dto.priority || 0 })
          .build();
        this.rmqClient.emit('notification.process', record);
        return Promise.resolve();
      }
    });

    await Promise.all(promises);
    return { success: true, count: createdNotifications.length, batchId };
  }

  createBroadcast(dto: CreateBroadcastDto) {
    const batchId = randomUUID();
    const payload = {
      templateId: dto.templateId,
      payload: dto.payload,
      delayMs: dto.delayMs,
      priority: dto.priority,
      batchId,
    };

    const record = new RmqRecordBuilder(payload)
      .setOptions({ priority: dto.priority || 0 })
      .build();

    this.rmqClient.emit('notification.broadcast', record);
    return { success: true, message: 'Broadcast queued for processing', batchId };
  }

  async getNotificationStatus(id: string) {
    const notification = await this.db.notification.findUnique({
      where: { id },
      select: {
        id: true,
        createdAt: true,
        deliveries: {
          select: {
            channel: true,
            status: true,
            sentAt: true,
            readAt: true,
            error: true,
          },
        },
      },
    });

    if (!notification)
      throw new NotFoundException(`Notification with ID ${id} not found`);
    return notification;
  }

  async markAsRead(id: string) {
    await this.db.notificationDelivery.updateMany({
      where: { notificationId: id },
      data: { status: 'READ', readAt: new Date() },
    });

    return { success: true, id };
  }

  async getBatchStatus(batchId: string) {
    const notifications = await this.db.notification.findMany({
      where: { batchId },
      include: {
        deliveries: {
          select: {
            channel: true,
            status: true,
            sentAt: true,
            readAt: true,
            error: true,
          },
        },
      },
    });

    if (!notifications.length)
      throw new NotFoundException(`Batch ${batchId} not found`);
    return { batchId, total: notifications.length, notifications };
  }
}
