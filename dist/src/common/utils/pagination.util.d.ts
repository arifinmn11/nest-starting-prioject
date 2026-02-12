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
export declare class PaginationUtil {
    static getSkipTake(page?: number, limit?: number): {
        skip: number;
        take: number;
    };
    static buildMeta(total: number, page: number, limit: number): PaginationMeta;
    static buildResult<T>(data: T[], total: number, page: number, limit: number): PaginatedResult<T>;
}
