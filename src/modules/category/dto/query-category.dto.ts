import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { BaseQueryDto } from '../../../common/dto/base-query.dto';

export class QueryCategoryDto extends BaseQueryDto {
  @ApiPropertyOptional({
    example: 'tech',
    description: 'Search by name or slug',
  })
  @IsOptional()
  @IsString()
  search?: string;
}
