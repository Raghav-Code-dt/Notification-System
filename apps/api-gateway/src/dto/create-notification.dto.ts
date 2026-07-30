import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, Max } from 'class-validator';

export class CreateNotificationDto {
  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsString()
  @IsNotEmpty()
  templateId: string;

  // Optional dynamic variables to replace in the template
  @IsOptional()
  payload?: Record<string, any>;

  // If provided, the notification will be scheduled via the Delayed Exchange plugin
  @IsNumber()
  @IsOptional()
  delayMs?: number;

  // Queue priority (1-10)
  @IsNumber()
  @Min(1)
  @Max(10)
  @IsOptional()
  priority?: number;
}
