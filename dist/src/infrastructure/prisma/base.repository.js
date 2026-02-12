"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseRepository = void 0;
class BaseRepository {
    prisma;
    modelName;
    constructor(prisma, modelName) {
        this.prisma = prisma;
        this.modelName = modelName;
    }
    async findAll(params) {
        return this.prisma[this.modelName].findMany({
            ...params,
            where: {
                ...params?.where,
                deletedAt: null,
            },
        });
    }
    async findOne(id) {
        return this.prisma[this.modelName].findFirst({
            where: {
                id,
                deletedAt: null,
            },
        });
    }
    async create(data) {
        return this.prisma[this.modelName].create({
            data,
        });
    }
    async update(id, data) {
        return this.prisma[this.modelName].update({
            where: { id },
            data,
        });
    }
    async delete(id) {
        return this.prisma[this.modelName].delete({
            where: { id },
        });
    }
    async softDelete(id) {
        return this.prisma[this.modelName].update({
            where: { id },
            data: { deletedAt: new Date() },
        });
    }
    async count(where) {
        return this.prisma[this.modelName].count({
            where: {
                ...where,
                deletedAt: null,
            },
        });
    }
    async findWithPagination(params) {
        const { skip = 0, take = 10, where, orderBy, include } = params;
        const [data, total] = await Promise.all([
            this.prisma[this.modelName].findMany({
                skip,
                take,
                where: {
                    ...where,
                    deletedAt: null,
                },
                orderBy,
                include,
            }),
            this.count(where),
        ]);
        return {
            data,
            meta: {
                total,
                page: Math.floor(skip / take) + 1,
                limit: take,
                totalPages: Math.ceil(total / take),
            },
        };
    }
}
exports.BaseRepository = BaseRepository;
//# sourceMappingURL=base.repository.js.map