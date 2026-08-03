import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsArray,
  Min,
  Max,
  IsIn,
} from 'class-validator';

export class CreateBulkNotificationDto {
  @ApiProperty({
    description: 'List of User IDs to send notifications to',
    example: ['user-1', 'user-2'],
  })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  userIds: string[];

  @ApiProperty({
    description: 'The template ID to use',
    example: 'template-xyz',
  })
  @IsString()
  @IsNotEmpty()
  templateId: string;

  @ApiPropertyOptional({
    description: 'Dynamic payload for the template',
    example: { event: 'Sale' },
  })
  @IsOptional()
  payload?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Delay before sending (ms)' })
  @IsNumber()
  @IsOptional()
  delayMs?: number;

  @ApiPropertyOptional({ description: 'Priority of the message (1-10)' })
  @IsNumber()
  @Min(1)
  @Max(10)
  @IsOptional()
  priority?: number;

  @ApiPropertyOptional({
    description:
      'Channels to deliver to. If empty, uses user preferences and defaults.',
    type: [String],
    example: ['email', 'sms'],
  })
  @IsArray()
  @IsString({ each: true })
  @IsIn(['email', 'sms', 'push', 'whatsapp', 'inapp'], { each: true })
  @IsOptional()
  channels?: string[];
}
