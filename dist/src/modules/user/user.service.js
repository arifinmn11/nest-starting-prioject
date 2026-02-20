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
exports.UserService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/prisma/prisma.service");
const exceptions_1 = require("../../common/exceptions");
const pagination_util_1 = require("../../common/utils/pagination.util");
const password_util_1 = require("../../common/utils/password.util");
let UserService = class UserService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto, userCreated) {
        const fullName = `${dto.firstName} ${dto.lastName}`;
        const existing = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });
        if (existing) {
            throw new exceptions_1.ConflictException('User with this email already exists');
        }
        const hashedPassword = await password_util_1.PasswordUtil.hash(dto.password);
        const user = await this.prisma.user.create({
            data: {
                ...dto,
                password: hashedPassword,
                createdBy: fullName,
                updatedBy: fullName,
            },
        });
        const { password, ...result } = user;
        return result;
    }
    async findAll(query) {
        const { page = 1, limit = 10, search, isActive } = query;
        const { skip, take } = pagination_util_1.PaginationUtil.getSkipTake(page, limit);
        const where = {
            deletedAt: null,
        };
        if (search) {
            where.OR = [
                { email: { contains: search, mode: 'insensitive' } },
                { firstName: { contains: search, mode: 'insensitive' } },
                { lastName: { contains: search, mode: 'insensitive' } },
            ];
        }
        if (isActive !== undefined) {
            where.isActive = isActive;
        }
        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                skip,
                take,
                select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true,
                    _count: {
                        select: {
                            roles: true,
                            posts: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.user.count({ where }),
        ]);
        return pagination_util_1.PaginationUtil.buildResult(users, total, page, limit);
    }
    async findOne(id) {
        const user = await this.prisma.user.findFirst({
            where: { id, deletedAt: null },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
                _count: {
                    select: {
                        roles: true,
                        posts: true,
                    },
                },
            },
        });
        if (!user) {
            throw new exceptions_1.NotFoundException('User not found');
        }
        return user;
    }
    async update(id, dto, userUpdated) {
        await this.findOne(id);
        const fullName = `${userUpdated.firstName} ${userUpdated.lastName}`;
        if (dto.email) {
            const existing = await this.prisma.user.findFirst({
                where: {
                    id: { not: id },
                    email: dto.email,
                },
            });
            if (existing) {
                throw new exceptions_1.ConflictException('User with this email already exists');
            }
        }
        const user = await this.prisma.user.update({
            where: { id },
            data: {
                ...dto,
                updatedBy: fullName,
            },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
            },
        });
        return user;
    }
    async remove(id) {
        await this.findOne(id);
        const user = await this.prisma.user.update({
            where: { id },
            data: { deletedAt: new Date() },
            select: {
                id: true,
                email: true,
                deletedAt: true,
            },
        });
        return user;
    }
    async assignRoles(id, dto) {
        await this.findOne(id);
        const roles = await this.prisma.role.findMany({
            where: {
                id: { in: dto.roleIds },
                deletedAt: null,
            },
        });
        if (roles.length !== dto.roleIds.length) {
            throw new exceptions_1.NotFoundException('One or more roles not found');
        }
        await this.prisma.userRole.deleteMany({
            where: { userId: id },
        });
        const userRoles = dto.roleIds.map((roleId) => ({
            userId: id,
            roleId,
        }));
        await this.prisma.userRole.createMany({
            data: userRoles,
        });
        return this.getRoles(id);
    }
    async getRoles(id) {
        await this.findOne(id);
        const userRoles = await this.prisma.userRole.findMany({
            where: { userId: id },
            include: {
                role: {
                    select: {
                        id: true,
                        name: true,
                        description: true,
                        level: true,
                    },
                },
            },
        });
        return {
            userId: id,
            roles: userRoles.map((ur) => ur.role),
        };
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UserService);
//# sourceMappingURL=user.service.js.map