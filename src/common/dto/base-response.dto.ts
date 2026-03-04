import { ApiProperty } from '@nestjs/swagger';
import { Type } from '@nestjs/common';
import { applyDecorators } from '@nestjs/common';
import { ApiOkResponse } from '@nestjs/swagger';

// ─── Meta ─────────────────────────────────────────────────────────────────────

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

// ─── Generic paginated data wrapper ───────────────────────────────────────────

/**
 * Creates a Swagger DTO that represents the inner `data` field of a paginated
 * response:  { data: T[], meta: PaginationMetaDto }
 */
export function PaginatedResponseDto<T>(ItemDto: Type<T>) {
  class PaginatedResponseDtoClass {
    @ApiProperty({ type: [ItemDto] })
    data: T[];

    @ApiProperty({ type: PaginationMetaDto })
    meta: PaginationMetaDto;
  }

  Object.defineProperty(PaginatedResponseDtoClass, 'name', {
    value: `Paginated${ItemDto.name}Dto`,
  });

  return PaginatedResponseDtoClass;
}

// ─── Full API response wrapper ─────────────────────────────────────────────────

/**
 * Wraps a `PaginatedResponseDto` in the standard API envelope produced by the
 * `ResponseInterceptor`:
 *
 *  {
 *    success : true,
 *    message : "Success",
 *    data    : { data: T[], meta: PaginationMetaDto }
 *  }
 */
export function PaginatedApiResponseDto<T>(ItemDto: Type<T>) {
  const InnerDto = PaginatedResponseDto(ItemDto);

  class PaginatedApiResponseDtoClass {
    @ApiProperty({ example: true })
    success: boolean;

    @ApiProperty({ example: 'Success' })
    message: string;

    @ApiProperty({ type: () => InnerDto })
    data: InstanceType<typeof InnerDto>;
  }

  Object.defineProperty(PaginatedApiResponseDtoClass, 'name', {
    value: `PaginatedApi${ItemDto.name}ResponseDto`,
  });

  return PaginatedApiResponseDtoClass;
}

/**
 * Wraps a single-item DTO in the standard API envelope produced by the
 * `ResponseInterceptor`:
 *
 *  {
 *    success : true,
 *    message : "Success",
 *    data    : T
 *  }
 */
export function SingleApiResponseDto<T>(ItemDto: Type<T>) {
  class SingleApiResponseDtoClass {
    @ApiProperty({ example: true })
    success: boolean;

    @ApiProperty({ example: 'Success' })
    message: string;

    @ApiProperty({ type: () => ItemDto })
    data: T;
  }

  Object.defineProperty(SingleApiResponseDtoClass, 'name', {
    value: `Single${ItemDto.name}ApiResponseDto`,
  });

  return SingleApiResponseDtoClass;
}

// ─── Reusable decorators ───────────────────────────────────────────────────────

/**
 * Drop-in replacement for `@ApiOkResponse` on list/paginated endpoints.
 * Documents the full `{ success, message, data: { data[], meta } }` shape.
 */
export function ApiPaginatedResponse<T>(
  ItemDto: Type<T>,
  description = 'Paginated response',
) {
  return applyDecorators(
    ApiOkResponse({
      description,
      type: PaginatedApiResponseDto(ItemDto),
    }),
  );
}

/**
 * Drop-in replacement for `@ApiOkResponse` on single-item endpoints.
 * Documents the full `{ success, message, data: T }` shape.
 */
export function ApiSingleResponse<T>(
  ItemDto: Type<T>,
  description = 'Successful response',
) {
  return applyDecorators(
    ApiOkResponse({
      description,
      type: SingleApiResponseDto(ItemDto),
    }),
  );
}
