import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { QueryRoleDto } from './dto/query-role.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
export declare class RoleService {
    private prisma;
    constructor(prisma: PrismaService);
    create(dto: CreateRoleDto, user: any): Promise<{
        parentRole: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            createdBy: string | null;
            updatedBy: string | null;
            level: number;
            parentRoleId: string | null;
        } | null;
    } & {
        id: string;
        name: string;
        description: string | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: string | null;
        updatedBy: string | null;
        level: number;
        parentRoleId: string | null;
    }>;
    findAll(query: QueryRoleDto): Promise<import("../../common/utils/pagination.util").PaginatedResult<{
        parentRole: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            createdBy: string | null;
            updatedBy: string | null;
            level: number;
            parentRoleId: string | null;
        } | null;
        _count: {
            users: number;
            permissions: number;
        };
    } & {
        id: string;
        name: string;
        description: string | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: string | null;
        updatedBy: string | null;
        level: number;
        parentRoleId: string | null;
    }>>;
    findOne(id: string): Promise<{
        parentRole: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            createdBy: string | null;
            updatedBy: string | null;
            level: number;
            parentRoleId: string | null;
        } | null;
        childRoles: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            createdBy: string | null;
            updatedBy: string | null;
            level: number;
            parentRoleId: string | null;
        }[];
        _count: {
            users: number;
            permissions: number;
        };
    } & {
        id: string;
        name: string;
        description: string | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: string | null;
        updatedBy: string | null;
        level: number;
        parentRoleId: string | null;
    }>;
    update(id: string, dto: UpdateRoleDto, user: any): Promise<{
        parentRole: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            createdBy: string | null;
            updatedBy: string | null;
            level: number;
            parentRoleId: string | null;
        } | null;
    } & {
        id: string;
        name: string;
        description: string | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: string | null;
        updatedBy: string | null;
        level: number;
        parentRoleId: string | null;
    }>;
    remove(id: string): Promise<{
        id: string;
        name: string;
        description: string | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: string | null;
        updatedBy: string | null;
        level: number;
        parentRoleId: string | null;
    }>;
    assignPermissions(id: string, dto: AssignPermissionsDto): Promise<{
        roleId: string;
        permissions: {
            id: string;
            name: string;
            resource: string;
            action: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            createdBy: string | null;
            updatedBy: string | null;
        }[];
    }>;
    getPermissions(id: string): Promise<{
        roleId: string;
        permissions: {
            id: string;
            name: string;
            resource: string;
            action: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            createdBy: string | null;
            updatedBy: string | null;
        }[];
    }>;
}
