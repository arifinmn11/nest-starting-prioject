import { ApiProperty } from '@nestjs/swagger';
import { Type } from '@nestjs/common';

export class PaginationMetaDto {
  @ApiProperty({ example: 100, description: 'Total number of records' })
  total: number;

  @ApiProperty({ example: 1, description: 'Current page number' })
  page: number;

  @ApiProperty({ example: 10, description: 'Number of records per page' })
  limit: number;

  @ApiProperty({ example: 10, description: 'Total number of pages' })
  totalPages: number;
}

export function PaginatedResponseDto<T>(ItemDto: Type<T>) {
  class PaginatedResponseDtoClass {
    @ApiProperty({ type: [ItemDto] })
    data: T[];

    @ApiProperty({ type: PaginationMetaDto })
    meta: PaginationMetaDto;
  }

  return PaginatedResponseDtoClass;
}
