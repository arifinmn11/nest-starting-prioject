import { PrismaService } from './prisma.service';
export interface IBaseRepository<T> {
    findAll(params?: any): Promise<T[]>;
    findOne(id: string): Promise<T | null>;
    create(data: any): Promise<T>;
    update(id: string, data: any): Promise<T>;
    delete(id: string): Promise<T>;
    softDelete(id: string): Promise<T>;
}
export declare abstract class BaseRepository<T> implements IBaseRepository<T> {
    protected readonly prisma: PrismaService;
    protected readonly modelName: string;
    constructor(prisma: PrismaService, modelName: string);
    findAll(params?: any): Promise<T[]>;
    findOne(id: string): Promise<T | null>;
    create(data: any): Promise<T>;
    update(id: string, data: any): Promise<T>;
    delete(id: string): Promise<T>;
    softDelete(id: string): Promise<T>;
    count(where?: any): Promise<number>;
    findWithPagination(params: {
        skip?: number;
        take?: number;
        where?: any;
        orderBy?: any;
        include?: any;
    }): Promise<{
        data: any;
        meta: {
            total: any;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
}
