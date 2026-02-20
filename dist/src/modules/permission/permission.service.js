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
exports.PermissionService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/prisma/prisma.service");
const exceptions_1 = require("../../common/exceptions");
const pagination_util_1 = require("../../common/utils/pagination.util");
let PermissionService = class PermissionService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto, user) {
        const name = [user.firstName, user.lastName].filter(Boolean).join(' ');
        const existing = await this.prisma.permission.findFirst({
            where: {
                OR: [
                    { name: dto.name },
                    { resource: dto.resource, action: dto.action },
                ],
                deletedAt: null,
            },
        });
        if (existing) {
            throw new exceptions_1.ConflictException('Permission already exists');
        }
        return this.prisma.permission.create({
            data: {
                ...dto,
                createdBy: name,
                updatedBy: name,
            },
        });
    }
    async findAll(query) {
        const { page = 1, limit = 10, resource, action, search } = query;
        const { skip, take } = pagination_util_1.PaginationUtil.getSkipTake(page, limit);
        const where = {
            deletedAt: null,
        };
        if (resource) {
            where.resource = resource;
        }
        if (action) {
            where.action = action;
        }
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { resource: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
            ];
        }
        const [data, total] = await Promise.all([
            this.prisma.permission.findMany({
                where,
                skip,
                take,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.permission.count({ where }),
        ]);
        return pagination_util_1.PaginationUtil.buildResult(data, total, page, limit);
    }
    async findOne(id) {
        const permission = await this.prisma.permission.findFirst({
            where: { id, deletedAt: null },
        });
        if (!permission) {
            throw new exceptions_1.NotFoundException('Permission not found');
        }
        return permission;
    }
    async update(id, dto, user) {
        await this.findOne(id);
        const name = [user.firstName, user.lastName].filter(Boolean).join(' ');
        if (dto.name || dto.resource || dto.action) {
            const existing = await this.prisma.permission.findFirst({
                where: {
                    id: { not: id },
                    OR: [
                        dto.name ? { name: dto.name } : {},
                        dto.resource && dto.action
                            ? { resource: dto.resource, action: dto.action }
                            : {},
                    ].filter((obj) => Object.keys(obj).length > 0),
                    deletedAt: null,
                },
            });
            if (existing) {
                throw new exceptions_1.ConflictException('Permission with these values already exists');
            }
        }
        return this.prisma.permission.update({
            where: { id },
            data: { ...dto, updatedBy: name },
        });
    }
    async remove(id) {
        await this.findOne(id);
        return this.prisma.permission.update({
            where: { id },
            data: { deletedAt: new Date() },
        });
    }
};
exports.PermissionService = PermissionService;
exports.PermissionService = PermissionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PermissionService);
//# sourceMappingURL=permission.service.js.map