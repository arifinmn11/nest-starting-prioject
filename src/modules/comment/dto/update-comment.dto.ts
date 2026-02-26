import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class UpdateCommentDto {
  @ApiPropertyOptional({ example: 'Updated content.' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  content?: string;
}
