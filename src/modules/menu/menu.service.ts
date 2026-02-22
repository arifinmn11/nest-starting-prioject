import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { ConflictException, NotFoundException } from '../../common/exceptions';

// ─── Reusable Prisma fragment ──────────────────────────────────────────────────

const MENU_INCLUDE = {
  children: {
    where: { deletedAt: null },
    orderBy: { order: 'asc' as const },
  },
} as const;

// ─── Helper ────────────────────────────────────────────────────────────────────

function getFullName(user: { firstName?: string; lastName?: string }): string {
  return [user.firstName, user.lastName].filter(Boolean).join(' ');
}

// ─── Service ───────────────────────────────────────────────────────────────────

@Injectable()
export class MenuService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateMenuDto, user: any) {
    const existing = await this.prisma.menu.findUnique({
      where: { resource: dto.resource },
    });

    if (existing) {
      throw new ConflictException(
        `Menu for resource "${dto.resource}" already exists`,
      );
    }

    if (dto.parentId) {
      await this.validateParent(dto.parentId);
    }

    const name = getFullName(user);
    return this.prisma.menu.create({
      data: { ...dto, createdBy: name, updatedBy: name },
      include: MENU_INCLUDE,
    });
  }

  async findAll() {
    // Return only top-level menus (no parent), with nested children
    return this.prisma.menu.findMany({
      where: { parentId: null, deletedAt: null },
      include: MENU_INCLUDE,
      orderBy: { order: 'asc' },
    });
  }

  async findAllFlat() {
    return this.prisma.menu.findMany({
      where: { deletedAt: null },
      orderBy: [{ order: 'asc' }, { name: 'asc' }],
    });
  }

  async findOne(id: string) {
    const menu = await this.prisma.menu.findFirst({
      where: { id, deletedAt: null },
      include: MENU_INCLUDE,
    });

    if (!menu) {
      throw new NotFoundException('Menu not found');
    }

    return menu;
  }

  async findByResource(resource: string) {
    return this.prisma.menu.findUnique({
      where: { resource },
    });
  }

  async update(id: string, dto: UpdateMenuDto, user: any) {
    await this.findOne(id);

    if (dto.resource) {
      const conflict = await this.prisma.menu.findFirst({
        where: { resource: dto.resource, id: { not: id } },
      });
      if (conflict) {
        throw new ConflictException(
          `Menu for resource "${dto.resource}" already exists`,
        );
      }
    }

    if (dto.parentId) {
      if (dto.parentId === id) {
        throw new ConflictException('Menu cannot be its own parent');
      }
      await this.validateParent(dto.parentId);
    }

    return this.prisma.menu.update({
      where: { id },
      data: { ...dto, updatedBy: getFullName(user) },
      include: MENU_INCLUDE,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.menu.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  // ─── Private helpers ────────────────────────────────────────────────────────

  private async validateParent(parentId: string) {
    const parent = await this.prisma.menu.findFirst({
      where: { id: parentId, deletedAt: null },
    });
    if (!parent) {
      throw new NotFoundException('Parent menu not found');
    }
  }
}
