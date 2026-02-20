"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoleService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/prisma/prisma.service");
const exceptions_1 = require("../../common/exceptions");
const pagination_util_1 = require("../../common/utils/pagination.util");
let RoleService = class RoleService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto, user) {
        const existing = await this.prisma.role.findFirst({
            where: {
                name: dto.name,
                deletedAt: null,
            },
        });
        if (existing) {
            throw new exceptions_1.ConflictException('Role with this name already exists');
        }
        const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ');
        if (dto.parentRoleId) {
            const parentRole = await this.prisma.role.findFirst({
                where: { id: dto.parentRoleId, deletedAt: null },
            });
            if (!parentRole) {
                throw new exceptions_1.NotFoundException('Parent role not found');
            }
            if (dto.level && dto.level >= parentRole.level) {
                throw new exceptions_1.BadRequestException('Child role level must be lower than parent role level');
            }
        }
        return this.prisma.role.create({
            data: dto,
            include: {
                parentRole: true,
            },
        });
    }
    async findAll(query) {
        const { page = 1, limit = 10, search, minLevel, maxLevel } = query;
        const { skip, take } = pagination_util_1.PaginationUtil.getSkipTake(page, limit);
        const where = {
            deletedAt: null,
        };
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
            ];
        }
        if (minLevel !== undefined || maxLevel !== undefined) {
            where.level = {};
            if (minLevel !== undefined) {
                where.level.gte = minLevel;
            }
            if (maxLevel !== undefined) {
                where.level.lte = maxLevel;
            }
        }
        const [data, total] = await Promise.all([
            this.prisma.role.findMany({
                where,
                skip,
                take,
                include: {
                    parentRole: true,
                    _count: {
                        select: {
                            users: true,
                            permissions: true,
                        },
                    },
                },
                orderBy: { level: 'desc' },
            }),
            this.prisma.role.count({ where }),
        ]);
        return pagination_util_1.PaginationUtil.buildResult(data, total, page, limit);
    }
    async findOne(id) {
        const role = await this.prisma.role.findFirst({
            where: { id, deletedAt: null },
            include: {
                parentRole: true,
                childRoles: true,
                _count: {
                    select: {
                        users: true,
                        permissions: true,
                    },
                },
            },
        });
        if (!role) {
            throw new exceptions_1.NotFoundException('Role not found');
        }
        return role;
    }
    async update(id, dto, user) {
        await this.findOne(id);
        const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ');
        if (dto.name) {
            const existing = await this.prisma.role.findFirst({
                where: {
                    id: { not: id },
                    name: dto.name,
                    deletedAt: null,
                },
            });
            if (existing) {
                throw new exceptions_1.ConflictException('Role with this name already exists');
            }
        }
        if (dto.parentRoleId) {
            const parentRole = await this.prisma.role.findFirst({
                where: { id: dto.parentRoleId, deletedAt: null },
            });
            if (!parentRole) {
                throw new exceptions_1.NotFoundException('Parent role not found');
            }
            if (dto.parentRoleId === id) {
                throw new exceptions_1.BadRequestException('Role cannot be its own parent');
            }
        }
        return this.prisma.role.update({
            where: { id },
            data: {
                ...dto,
                updatedBy: fullName,
            },
            include: {
                parentRole: true,
            },
        });
    }
    async remove(id) {
        const role = await this.findOne(id);
        if (role.childRoles && role.childRoles.length > 0) {
            throw new exceptions_1.BadRequestException('Cannot delete role with child roles. Delete or reassign child roles first.');
        }
        return this.prisma.role.update({
            where: { id },
            data: { deletedAt: new Date() },
        });
    }
    async assignPermissions(id, dto) {
        await this.findOne(id);
        const permissions = await this.prisma.permission.findMany({
            where: {
                id: { in: dto.permissionIds },
                deletedAt: null,
            },
        });
        if (permissions.length !== dto.permissionIds.length) {
            throw new exceptions_1.NotFoundException('One or more permissions not found');
        }
        await this.prisma.rolePermission.deleteMany({
            where: { roleId: id },
        });
        const rolePermissions = dto.permissionIds.map((permissionId) => ({
            roleId: id,
            permissionId,
        }));
        await this.prisma.rolePermission.createMany({
            data: rolePermissions,
        });
        return this.getPermissions(id);
    }
    async getPermissions(id) {
        await this.findOne(id);
        const rolePermissions = await this.prisma.rolePermission.findMany({
            where: { roleId: id },
            include: {
                permission: true,
            },
        });
        return {
            roleId: id,
            permissions: rolePermissions.map((rp) => rp.permission),
        };
    }
};
exports.RoleService = RoleService;
exports.RoleService = RoleService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], RoleService);
//# sourceMappingURL=role.service.js.map