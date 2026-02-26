import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';

export class CreateTagDto {
  @ApiProperty({ example: 'NestJS', description: 'Tag name' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name: string;

  @ApiPropertyOptional({
    example: 'nestjs',
    description: 'URL-friendly slug (auto-generated from name if omitted)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  slug?: string;
}
