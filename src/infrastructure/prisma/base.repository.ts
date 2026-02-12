import { PrismaService } from './prisma.service';

export interface IBaseRepository<T> {
  findAll(params?: any): Promise<T[]>;
  findOne(id: string): Promise<T | null>;
  create(data: any): Promise<T>;
  update(id: string, data: any): Promise<T>;
  delete(id: string): Promise<T>;
  softDelete(id: string): Promise<T>;
}

export abstract class BaseRepository<T> implements IBaseRepository<T> {
  constructor(
    protected readonly prisma: PrismaService,
    protected readonly modelName: string,
  ) {}

  async findAll(params?: any): Promise<T[]> {
    return this.prisma[this.modelName].findMany({
      ...params,
      where: {
        ...params?.where,
        deletedAt: null,
      },
    });
  }

  async findOne(id: string): Promise<T | null> {
    return this.prisma[this.modelName].findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });
  }

  async create(data: any): Promise<T> {
    return this.prisma[this.modelName].create({
      data,
    });
  }

  async update(id: string, data: any): Promise<T> {
    return this.prisma[this.modelName].update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<T> {
    return this.prisma[this.modelName].delete({
      where: { id },
    });
  }

  async softDelete(id: string): Promise<T> {
    return this.prisma[this.modelName].update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async count(where?: any): Promise<number> {
    return this.prisma[this.modelName].count({
      where: {
        ...where,
        deletedAt: null,
      },
    });
  }

  async findWithPagination(params: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
    include?: any;
  }) {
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
