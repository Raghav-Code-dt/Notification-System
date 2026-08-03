import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  All,
} from '@nestjs/common';
import { ApiGatewayService } from './api-gateway.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { CreateBulkNotificationDto } from './dto/create-bulk.dto';
import { CreateBroadcastDto } from './dto/create-broadcast.dto';

import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';

@ApiTags('notifications')
@Controller('notifications')
export class ApiGatewayController {
  constructor(private readonly apiGatewayService: ApiGatewayService) {}
  @Get()
  @ApiOperation({ summary: 'Health check / Hello' })
  greet() {
    return this.apiGatewayService.getHello();
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a single notification' })
  @ApiResponse({
    status: 201,
    description: 'The notification was accepted for processing.',
  })
  async createNotification(@Body() dto: CreateNotificationDto) {
    return this.apiGatewayService.createNotification(dto);
  }

  @Post('bulk')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create bulk notifications for multiple users' })
  async createBulk(@Body() dto: CreateBulkNotificationDto) {
    return this.apiGatewayService.createBulkNotification(dto);
  }

  @Post('broadcast')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Broadcast a notification to all users' })
  async createBroadcast(@Body() dto: CreateBroadcastDto) {
    return this.apiGatewayService.createBroadcast(dto);
  }

  @Get('bulk/:batchId')
  @ApiOperation({ summary: 'Get the status of a bulk notification batch' })
  @ApiParam({ name: 'batchId', description: 'Batch ID' })
  async getBatchStatus(@Param('batchId') batchId: string) {
    return await this.apiGatewayService.getBatchStatus(batchId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get the status of a specific notification' })
  @ApiParam({ name: 'id', description: 'Notification ID' })
  async getStatus(@Param('id') id: string) {
    return this.apiGatewayService.getNotificationStatus(id);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark a notification as read' })
  @ApiParam({ name: 'id', description: 'Notification ID' })
  async markAsRead(@Param('id') id: string) {
    return this.apiGatewayService.markAsRead(id);
  }

  // @All('*path')
  // catchAllRoutes() {
  //   return 'This catches every request and method under /api';
  // }
}
