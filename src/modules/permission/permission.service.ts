import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { QueryPermissionDto } from './dto/query-permission.dto';
import { ConflictException, NotFoundException, ValidationException } from '../../common/exceptions';
import { PaginationUtil } from '../../common/utils/pagination.util';

// ─── Helper ────────────────────────────────────────────────────────────────────

function getFullName(user: { firstName?: string; lastName?: string }): string {
  return [user.firstName, user.lastName].filter(Boolean).join(' ');
}

// ─── Service ───────────────────────────────────────────────────────────────────

@Injectable()
export class PermissionService {
  constructor(private prisma: PrismaService) { }

  async create(dto: CreatePermissionDto, user: any) {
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
      throw new ValidationException('Validation failed', 'VALIDATION_ERROR', {
        errors: [{ field: 'name', message: 'Permission already exists', code: 'VALIDATION_ERROR' }]
      });
    }

    const name = getFullName(user);
    return this.prisma.permission.create({
      data: { ...dto, createdBy: name, updatedBy: name },
    });
  }

  async findAll(query: QueryPermissionDto) {
    const {
      page = 1,
      limit = 10,
      resource,
      action,
      search,
      sortBy,
      sortOrder = 'desc',
    } = query;

    const { skip, take } = PaginationUtil.getSkipTake(page, limit);
    const orderBy = PaginationUtil.buildOrderBy(
      sortBy,
      sortOrder,
      ['name', 'resource', 'action', 'createdAt', 'updatedAt'],
      'createdAt',
    );

    const where: any = { deletedAt: null };

    if (resource) where.resource = resource;
    if (action) where.action = action;

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { resource: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.permission.findMany({ where, skip, take, orderBy }),
      this.prisma.permission.count({ where }),
    ]);

    return PaginationUtil.buildResult(data, total, page, limit);
  }

  async findOne(id: string) {
    const permission = await this.prisma.permission.findFirst({
      where: { id, deletedAt: null },
    });

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    return permission;
  }

  async update(id: string, dto: UpdatePermissionDto, user: any) {
    await this.findOne(id);

    if (dto.name || dto.resource || dto.action) {
      const conflictClauses = [
        dto.name ? { name: dto.name } : null,
        dto.resource && dto.action
          ? { resource: dto.resource, action: dto.action }
          : null,
      ].filter(Boolean) as object[];

      const existing = await this.prisma.permission.findFirst({
        where: { id: { not: id }, OR: conflictClauses, deletedAt: null },
      });

      if (existing) {
        throw new ValidationException('Validation failed', 'VALIDATION_ERROR', {
          errors: [{ field: 'name', message: 'Permission with these values already exists', code: 'VALIDATION_ERROR' }]
        });
      }
    }

    return this.prisma.permission.update({
      where: { id },
      data: { ...dto, updatedBy: getFullName(user) },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.permission.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
