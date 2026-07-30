import { Module } from '@nestjs/common';
import { ApiGatewayController } from './api-gateway.controller';
import { ApiGatewayService } from './api-gateway.service';
import { MessagingModule } from '@app/messaging';
import { DatabaseModule } from '@app/database';

@Module({
  imports: [MessagingModule, DatabaseModule],
  controllers: [ApiGatewayController],
  providers: [ApiGatewayService],
})
export class ApiGatewayModule {}
