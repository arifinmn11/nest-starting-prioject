import { IsOptional, IsString, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class QueryRoleDto {
  @ApiPropertyOptional({
    example: 1,
    description: 'Page number',
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    example: 10,
    description: 'Number of items per page',
    default: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({
    example: 'ADMIN',
    description: 'Search in role name or description',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    example: 800,
    description: 'Filter by minimum level',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  minLevel?: number;

  @ApiPropertyOptional({
    example: 1000,
    description: 'Filter by maximum level',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  maxLevel?: number;
}
