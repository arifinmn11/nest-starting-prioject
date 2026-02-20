import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';
import { AssignRolesDto } from './dto/assign-roles.dto';
export declare class UserService {
    private prisma;
    constructor(prisma: PrismaService);
    create(dto: CreateUserDto, userCreated: any): Promise<{
        id: string;
        email: string;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: string | null;
        updatedBy: string | null;
    }>;
    findAll(query: QueryUserDto): Promise<import("../../common/utils/pagination.util").PaginatedResult<{
        id: string;
        email: string;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        _count: {
            roles: number;
            posts: number;
        };
    }>>;
    findOne(id: string): Promise<{
        id: string;
        email: string;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        _count: {
            roles: number;
            posts: number;
        };
    }>;
    update(id: string, dto: UpdateUserDto, userUpdated: any): Promise<{
        id: string;
        email: string;
        firstName: string | null;
        lastName: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    remove(id: string): Promise<{
        id: string;
        email: string;
        deletedAt: Date | null;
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
