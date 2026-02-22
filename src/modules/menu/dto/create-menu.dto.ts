import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsInt,
  IsUUID,
  Min,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateMenuDto {
  @ApiProperty({ example: 'Posts', description: 'Human-readable menu label' })
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    example: 'posts',
    description: 'Resource key — must match a Permission.resource value',
  })
  @IsString()
  @MaxLength(100)
  resource: string;

  @ApiProperty({ example: '/posts', description: 'Frontend route path' })
  @IsString()
  @MaxLength(200)
  route: string;

  @ApiPropertyOptional({
    example: 'file-text',
    description: 'Lucide icon name',
    default: 'circle',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  icon?: string;

  @ApiPropertyOptional({
    example: 0,
    description: 'Sort order within the same parent level',
    default: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  order?: number;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether the menu is active/visible',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    example: null,
    description: 'Parent menu ID for nested menus',
    nullable: true,
  })
  @IsOptional()
  @IsUUID()
  parentId?: string | null;
}
