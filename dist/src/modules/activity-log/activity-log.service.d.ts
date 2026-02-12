import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { QueryActivityLogDto } from './dto/query-activity-log.dto';
export declare class ActivityLogService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(query: QueryActivityLogDto): Promise<import("../../common/utils/pagination.util").PaginatedResult<{
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
        } | null;
    } & {
        id: string;
        action: string;
        createdAt: Date;
        userId: string | null;
        entity: string;
        entityId: string | null;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
    }>>;
    findOne(id: string): Promise<{
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
        } | null;
    } & {
        id: string;
        action: string;
        createdAt: Date;
        userId: string | null;
        entity: string;
        entityId: string | null;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
}
