import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  Min,
  Max,
} from 'class-validator';

export class CreateBroadcastDto {
  @ApiProperty({
    description: 'The template ID to broadcast',
    example: 'template-xyz',
  })
  @IsString()
  @IsNotEmpty()
  templateId: string;

  @ApiPropertyOptional({
    description: 'Dynamic payload for the template',
    example: { event: 'Global Sale' },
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
}
