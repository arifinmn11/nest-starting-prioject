import { IsOptional, IsString, IsInt, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { BaseQueryDto, SortOrder } from '../../../common/dto/base-query.dto';

export class QueryRoleDto extends BaseQueryDto {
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

  @ApiPropertyOptional({
    enum: ['name', 'level', 'createdAt', 'updatedAt'],
    example: 'level',
    description: 'Field to sort by',
  })
  @IsOptional()
  @IsString()
  declare sortBy?: string;

  @ApiPropertyOptional({
    enum: SortOrder,
    example: SortOrder.DESC,
    description: 'Sort order: asc or desc',
  })
  @IsOptional()
  @IsEnum(SortOrder)
  declare sortOrder?: SortOrder;
}
