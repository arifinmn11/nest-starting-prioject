import { IsOptional, IsString, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { BaseQueryDto, SortOrder } from '../../../common/dto/base-query.dto';

export class QueryPermissionDto extends BaseQueryDto {
  @ApiPropertyOptional({
    example: 'users',
    description: 'Filter by resource',
  })
  @IsOptional()
  @IsString()
  resource?: string;

  @ApiPropertyOptional({
    example: 'create',
    description: 'Filter by action',
  })
  @IsOptional()
  @IsString()
  action?: string;

  @ApiPropertyOptional({
    example: 'user',
    description: 'Search in name, resource, or description',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    enum: ['name', 'resource', 'action', 'createdAt', 'updatedAt'],
    example: 'name',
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
