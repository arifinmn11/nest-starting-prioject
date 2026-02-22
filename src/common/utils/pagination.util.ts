export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: PaginationMeta;
}

export class PaginationUtil {
  static getSkipTake(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const take = limit;

    return { skip, take };
  }

  static buildMeta(total: number, page: number, limit: number): PaginationMeta {
    return {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  static buildResult<T>(
    data: T[],
    total: number,
    page: number,
    limit: number,
  ): PaginatedResult<T> {
    return {
      data,
      meta: this.buildMeta(total, page, limit),
    };
  }

  static buildOrderBy(
    sortBy: string | undefined,
    sortOrder: string = 'desc',
    allowedFields: string[],
    defaultField: string,
  ): Record<string, string> {
    const field =
      sortBy && allowedFields.includes(sortBy) ? sortBy : defaultField;
    return { [field]: sortOrder };
  }
}
