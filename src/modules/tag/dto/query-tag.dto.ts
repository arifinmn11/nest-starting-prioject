import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { BaseQueryDto } from '../../../common/dto/base-query.dto';

export class QueryTagDto extends BaseQueryDto {
  @ApiPropertyOptional({
    example: 'nest',
    description: 'Search by name or slug',
  })
  @IsOptional()
  @IsString()
  search?: string;
}
