import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { QueryRoleDto } from './dto/query-role.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import {
  ConflictException,
  NotFoundException,
  BadRequestException,
  ValidationException,
} from '../../common/exceptions';
import { PaginationUtil } from '../../common/utils/pagination.util';

// ─── Reusable Prisma fragments ─────────────────────────────────────────────────

const ROLE_INCLUDE = {
  parentRole: true,
  _count: { select: { users: true, permissions: true } },
} as const;

const ROLE_DETAIL_INCLUDE = {
  parentRole: true,
  childRoles: true,
  _count: { select: { users: true, permissions: true } },
} as const;

// ─── Helper ────────────────────────────────────────────────────────────────────

function getFullName(user: { firstName?: string; lastName?: string }): string {
  return [user.firstName, user.lastName].filter(Boolean).join(' ');
}

// ─── Service ───────────────────────────────────────────────────────────────────

@Injectable()
export class RoleService {
  constructor(private prisma: PrismaService) { }

  async create(dto: CreateRoleDto, user: any) {
    const existing = await this.prisma.role.findFirst({
      where: { name: dto.name, deletedAt: null },
    });

    if (existing) {
      throw new ValidationException('Validation failed', 'VALIDATION_ERROR', {
        errors: [{ field: 'name', message: 'Role with this name already exists', code: 'VALIDATION_ERROR' }]
      });
    }

    if (dto.parentRoleId) {
      await this.validateParentRole(dto.parentRoleId, dto.level);
    }

    return this.prisma.role.create({
      data: {
        ...dto,
        createdBy: getFullName(user),
        updatedBy: getFullName(user),
      },
      include: { parentRole: true },
    });
  }

  async findAll(query: QueryRoleDto) {
    const {
      page = 1,
      limit = 10,
      search,
      minLevel,
      maxLevel,
      sortBy,
      sortOrder = 'desc',
    } = query;

    const { skip, take } = PaginationUtil.getSkipTake(page, limit);
    const orderBy = PaginationUtil.buildOrderBy(
      sortBy,
      sortOrder,
      ['name', 'level', 'createdAt', 'updatedAt'],
      'level',
    );

    const where: any = { deletedAt: null };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (minLevel !== undefined || maxLevel !== undefined) {
      where.level = {};
      if (minLevel !== undefined) where.level.gte = minLevel;
      if (maxLevel !== undefined) where.level.lte = maxLevel;
    }

    const [data, total] = await Promise.all([
      this.prisma.role.findMany({
        where,
        skip,
        take,
        include: ROLE_INCLUDE,
        orderBy,
      }),
      this.prisma.role.count({ where }),
    ]);

    return PaginationUtil.buildResult(data, total, page, limit);
  }

  async findOne(id: string) {
    const role = await this.prisma.role.findFirst({
      where: { id, deletedAt: null },
      include: ROLE_DETAIL_INCLUDE,
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    return role;
  }

  async update(id: string, dto: UpdateRoleDto, user: any) {
    await this.findOne(id);

    if (dto.name) {
      const conflict = await this.prisma.role.findFirst({
        where: { id: { not: id }, name: dto.name, deletedAt: null },
      });
      if (conflict) {
        throw new ValidationException('Validation failed', 'VALIDATION_ERROR', {
          errors: [{ field: 'name', message: 'Role with this name already exists', code: 'VALIDATION_ERROR' }]
        });
      }
    }

    if (dto.parentRoleId) {
      if (dto.parentRoleId === id) {
        throw new BadRequestException('Role cannot be its own parent');
      }
      await this.validateParentRole(dto.parentRoleId, dto.level);
    }

    return this.prisma.role.update({
      where: { id },
      data: { ...dto, updatedBy: getFullName(user) },
      include: { parentRole: true },
    });
  }

  async remove(id: string) {
    const role = await this.findOne(id);

    if (role.childRoles?.length > 0) {
      throw new BadRequestException(
        'Cannot delete role with child roles. Delete or reassign child roles first.',
      );
    }

    return this.prisma.role.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async assignPermissions(id: string, dto: AssignPermissionsDto) {
    await this.findOne(id);

    const permissions = await this.prisma.permission.findMany({
      where: { id: { in: dto.permissionIds }, deletedAt: null },
    });

    if (permissions.length !== dto.permissionIds.length) {
      throw new NotFoundException('One or more permissions not found');
    }

    await this.prisma.rolePermission.deleteMany({ where: { roleId: id } });
    await this.prisma.rolePermission.createMany({
      data: dto.permissionIds.map((permissionId) => ({
        roleId: id,
        permissionId,
      })),
    });

    return this.getPermissions(id);
  }

  async getPermissions(id: string) {
    await this.findOne(id);

    const rolePermissions = await this.prisma.rolePermission.findMany({
      where: { roleId: id },
      include: { permission: true },
    });

    return {
      roleId: id,
      permissions: rolePermissions.map((rp) => rp.permission),
    };
  }

  async getGroupedPermissions(roleId: string) {
    await this.findOne(roleId); // validates role exists

    // Run all three queries in parallel
    const [allPermissions, rolePermissions, allMenus] = await Promise.all([
      this.prisma.permission.findMany({
        where: { deletedAt: null },
        orderBy: [{ resource: 'asc' }, { action: 'asc' }],
      }),
      this.prisma.rolePermission.findMany({
        where: { roleId },
        select: { permissionId: true },
      }),
      this.prisma.menu.findMany({
        where: { deletedAt: null },
        orderBy: { order: 'asc' },
      }),
    ]);

    const assignedIds = new Set(rolePermissions.map((rp) => rp.permissionId));

    // Build a resource → Menu lookup map
    const menuByResource = new Map(allMenus.map((m) => [m.resource, m]));

    // Group permissions by resource
    const ACTION_ORDER = ['read', 'create', 'update', 'delete'];
    const resourceMap = new Map<
      string,
      {
        id: string;
        name: string;
        action: string;
        description: string | null;
        is_active: boolean;
      }[]
    >();

    for (const p of allPermissions) {
      if (!resourceMap.has(p.resource)) resourceMap.set(p.resource, []);
      resourceMap.get(p.resource)!.push({
        id: p.id,
        name: p.name,
        action: p.action,
        description: p.description ?? null,
        is_active: assignedIds.has(p.id),
      });
    }

    // Sort a resource's permissions by canonical action order
    const sortActions = <T extends { action: string }>(items: T[]) =>
      items.sort(
        (a, b) =>
          (ACTION_ORDER.indexOf(a.action) === -1
            ? 99
            : ACTION_ORDER.indexOf(a.action)) -
          (ACTION_ORDER.indexOf(b.action) === -1
            ? 99
            : ACTION_ORDER.indexOf(b.action)),
      );

    // Fallback label/icon for resources with no Menu record yet
    const fallbackLabel = (r: string) =>
      r
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');

    const groups = [...resourceMap.entries()]
      .sort(([a], [b]) => {
        // Sort by Menu.order first, then alphabetically
        const orderA = menuByResource.get(a)?.order ?? 999;
        const orderB = menuByResource.get(b)?.order ?? 999;
        return orderA !== orderB ? orderA - orderB : a.localeCompare(b);
      })
      .map(([resource, permissions]) => {
        const menu = menuByResource.get(resource);
        const sorted = sortActions(permissions);
        return {
          resource,
          name: menu?.name ?? fallbackLabel(resource),
          icon: menu?.icon ?? 'circle',
          route: menu?.route ?? `/${resource}`,
          is_active: sorted.some((p) => p.is_active),
          permissions: sorted,
          children: [],
        };
      });

    return groups;
  }

  // ─── Private helpers ──────────────────────────────────────────────────────────

  private async validateParentRole(parentRoleId: string, level?: number) {
    const parentRole = await this.prisma.role.findFirst({
      where: { id: parentRoleId, deletedAt: null },
    });

    if (!parentRole) {
      throw new NotFoundException('Parent role not found');
    }

    if (level !== undefined && level >= parentRole.level) {
      throw new BadRequestException(
        'Child role level must be lower than parent role level',
      );
    }
  }
}
