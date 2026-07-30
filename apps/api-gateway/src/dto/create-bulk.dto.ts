import { IsString, IsNotEmpty, IsOptional, IsNumber, IsArray, Min, Max } from 'class-validator';

export class CreateBulkNotificationDto {
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  userIds: string[];

  @IsString()
  @IsNotEmpty()
  templateId: string;

  @IsOptional()
  payload?: Record<string, any>;

  @IsNumber()
  @IsOptional()
  delayMs?: number;

  @IsNumber()
  @Min(1)
  @Max(10)
  @IsOptional()
  priority?: number;
}
