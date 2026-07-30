import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, Max } from 'class-validator';

export class CreateBroadcastDto {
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
