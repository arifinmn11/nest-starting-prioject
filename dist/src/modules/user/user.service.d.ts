import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';
import { AssignRolesDto } from './dto/assign-roles.dto';
export declare class UserService {
    private prisma;
    constructor(prisma: PrismaService);
    create(dto: CreateUserDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: string | null;
        updatedBy: string | null;
        email: string;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
    }>;
    findAll(query: QueryUserDto): Promise<import("../../common/utils/pagination.util").PaginatedResult<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        _count: {
            roles: number;
            posts: number;
        };
        email: string;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
    }>>;
    findOne(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        _count: {
            roles: number;
            posts: number;
        };
        email: string;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
    }>;
    update(id: string, dto: UpdateUserDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
    }>;
    remove(id: string): Promise<{
        id: string;
        deletedAt: Date | null;
        email: string;
    }>;
    assignRoles(id: string, dto: AssignRolesDto): Promise<{
        userId: string;
        roles: {
            id: string;
            name: string;
            description: string | null;
            level: number;
        }[];
    }>;
    getRoles(id: string): Promise<{
        userId: string;
        roles: {
            id: string;
            name: string;
            description: string | null;
            level: number;
        }[];
    }>;
}
