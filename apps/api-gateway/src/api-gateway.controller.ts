import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiGatewayService } from './api-gateway.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { CreateBulkNotificationDto } from './dto/create-bulk.dto';
import { CreateBroadcastDto } from './dto/create-broadcast.dto';

@Controller('notifications')
export class ApiGatewayController {
  constructor(private readonly apiGatewayService: ApiGatewayService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createNotification(@Body() dto: CreateNotificationDto) {
    return this.apiGatewayService.createNotification(dto);
  }

  @Post('bulk')
  @HttpCode(HttpStatus.CREATED)
  async createBulk(@Body() dto: CreateBulkNotificationDto) {
    return this.apiGatewayService.createBulkNotification(dto);
  }

  @Post('broadcast')
  @HttpCode(HttpStatus.CREATED)
  async createBroadcast(@Body() dto: CreateBroadcastDto) {
    return this.apiGatewayService.createBroadcast(dto);
  }

  @Get(':id')
  async getStatus(@Param('id') id: string) {
    return this.apiGatewayService.getNotificationStatus(id);
  }

  @Patch(':id/read')
  async markAsRead(@Param('id') id: string) {
    return this.apiGatewayService.markAsRead(id);
  }
}
