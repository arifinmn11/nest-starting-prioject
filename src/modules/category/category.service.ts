import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { QueryCategoryDto } from './dto/query-category.dto';
import { ConflictException, NotFoundException, ValidationException } from '../../common/exceptions';
import { PaginationUtil } from '../../common/utils/pagination.util';

// ─── Helper ────────────────────────────────────────────────────────────────────

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function getFullName(user: any): string | null {
  if (!user) return null;
  const name = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
  return name || user.email || null;
}

// ─── Service ───────────────────────────────────────────────────────────────────

@Injectable()
export class CategoryService {
  constructor(private prisma: PrismaService) { }

  async create(dto: CreateCategoryDto, user?: any) {
    const slug = dto.slug ? toSlug(dto.slug) : toSlug(dto.name);
    const creatorName = getFullName(user);

    const existing = await this.prisma.category.findFirst({
      where: { OR: [{ name: dto.name }, { slug }], deletedAt: null },
    });
    if (existing) {
      throw new ValidationException('Validation failed', 'VALIDATION_ERROR', {
        errors: [{ field: 'name', message: 'Category name or slug already exists', code: 'VALIDATION_ERROR' }]
      });
    }

    return this.prisma.category.create({
      data: { ...dto, slug, createdBy: creatorName, updatedBy: creatorName },
    });
  }

  async findAll(query: QueryCategoryDto) {
    const { page = 1, limit = 10, search, sortBy, sortOrder = 'desc' } = query;

    const { skip, take } = PaginationUtil.getSkipTake(page, limit);
    const orderBy = PaginationUtil.buildOrderBy(
      sortBy,
      sortOrder,
      ['name', 'slug', 'createdAt'],
      'name',
    );

    const where: any = { deletedAt: null };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.category.findMany({ where, skip, take, orderBy }),
      this.prisma.category.count({ where }),
    ]);

    return PaginationUtil.buildResult(data, total, page, limit);
  }

  async findOne(id: string) {
    const category = await this.prisma.category.findFirst({
      where: { id, deletedAt: null },
    });
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async update(id: string, dto: UpdateCategoryDto, user?: any) {
    await this.findOne(id);
    const updaterName = getFullName(user);

    const slug = dto.slug
      ? toSlug(dto.slug)
      : dto.name
        ? toSlug(dto.name)
        : undefined;

    if (dto.name || slug) {
      const conflict = await this.prisma.category.findFirst({
        where: {
          OR: [
            ...(dto.name ? [{ name: dto.name }] : []),
            ...(slug ? [{ slug }] : []),
          ],
          id: { not: id },
          deletedAt: null,
        },
      });
      if (conflict) {
        throw new ValidationException('Validation failed', 'VALIDATION_ERROR', {
          errors: [{ field: 'name', message: 'Category name or slug already exists', code: 'VALIDATION_ERROR' }]
        });
      }
    }

    return this.prisma.category.update({
      where: { id },
      data: { ...dto, ...(slug ? { slug } : {}), updatedBy: updaterName },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.category.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
