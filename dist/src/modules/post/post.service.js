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
exports.PostService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/prisma/prisma.service");
const exceptions_1 = require("../../common/exceptions");
const pagination_util_1 = require("../../common/utils/pagination.util");
let PostService = class PostService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto, user) {
        const name = [user.firstName, user.lastName].filter(Boolean).join(' ');
        return this.prisma.post.create({
            data: {
                ...dto,
                authorId: user.id,
                createdBy: name,
                updatedBy: name,
            },
            include: {
                author: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
        });
    }
    async findAll(query) {
        const { page = 1, limit = 10, search, published, authorId } = query;
        const { skip, take } = pagination_util_1.PaginationUtil.getSkipTake(page, limit);
        const where = {
            deletedAt: null,
        };
        if (search) {
            where.OR = [
                { title: { contains: search, mode: 'insensitive' } },
                { content: { contains: search, mode: 'insensitive' } },
            ];
        }
        if (published !== undefined) {
            where.published = published;
        }
        if (authorId) {
            where.authorId = authorId;
        }
        const [data, total] = await Promise.all([
            this.prisma.post.findMany({
                where,
                skip,
                take,
                include: {
                    author: {
                        select: {
                            id: true,
                            email: true,
                            firstName: true,
                            lastName: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.post.count({ where }),
        ]);
        return pagination_util_1.PaginationUtil.buildResult(data, total, page, limit);
    }
    async findOne(id) {
        const post = await this.prisma.post.findFirst({
            where: { id, deletedAt: null },
            include: {
                author: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
        });
        if (!post) {
            throw new exceptions_1.NotFoundException('Post not found');
        }
        return post;
    }
    async update(id, dto, user) {
        await this.findOne(id);
        const name = [user.firstName, user.lastName].filter(Boolean).join(' ');
        return this.prisma.post.update({
            where: { id },
            data: {
                ...dto,
                updatedBy: name,
            },
            include: {
                author: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
        });
    }
    async remove(id, user) {
        await this.findOne(id);
        const name = [user.firstName, user.lastName].filter(Boolean).join(' ');
        return this.prisma.post.update({
            where: { id },
            data: { deletedAt: new Date(), updatedBy: name },
        });
    }
    async togglePublish(id, user) {
        const post = await this.findOne(id);
        const name = [user.firstName, user.lastName].filter(Boolean).join(' ');
        return this.prisma.post.update({
            where: { id },
            data: { published: !post.published, updatedBy: name },
            include: {
                author: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
        });
    }
};
exports.PostService = PostService;
exports.PostService = PostService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PostService);
//# sourceMappingURL=post.service.js.map