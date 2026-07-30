import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  Min,
  Max,
  IsArray,
  IsIn,
} from 'class-validator';

export class CreateNotificationDto {
  @ApiProperty({
    description: 'The unique ID of the user receiving the notification',
    example: 'user-123',
  })
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @ApiProperty({
    description: 'The unique ID of the template to use',
    example: 'template-xyz',
  })
  @IsString()
  @IsNotEmpty()
  templateId!: string;

  // Optional dynamic variables to replace in the template
  @ApiPropertyOptional({
    description: 'Dynamic variables for template rendering',
    example: { name: 'John Doe', orderId: '999' },
  })
  @IsOptional()
  payload?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Delay in milliseconds before sending',
    example: 5000,
  })
  @IsNumber()
  @IsOptional()
  delayMs?: number;

  @ApiPropertyOptional({
    description: 'Priority of the message in the queue (1-10)',
    example: 5,
    minimum: 1,
    maximum: 10,
  })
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
