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
} from '../../common/exceptions';
import { PaginationUtil } from '../../common/utils/pagination.util';

@Injectable()
export class RoleService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateRoleDto, user: any) {
    // Check if role already exists
    const existing = await this.prisma.role.findFirst({
      where: {
        name: dto.name,
        deletedAt: null,
      },
    });

    if (existing) {
      throw new ConflictException('Role with this name already exists');
    }

    const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ');

    // Validate parent role if provided
    if (dto.parentRoleId) {
      const parentRole = await this.prisma.role.findFirst({
        where: { id: dto.parentRoleId, deletedAt: null },
      });

      if (!parentRole) {
        throw new NotFoundException('Parent role not found');
      }

      // Prevent circular hierarchy
      if (dto.level && dto.level >= parentRole.level) {
        throw new BadRequestException(
          'Child role level must be lower than parent role level',
        );
      }
    }

    return this.prisma.role.create({
      data: dto,
      include: {
        parentRole: true,
      },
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

    const where: any = {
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
        orderBy,
      }),
      this.prisma.role.count({ where }),
    ]);

    return PaginationUtil.buildResult(data, total, page, limit);
  }

  async findOne(id: string) {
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
      throw new NotFoundException('Role not found');
    }

    return role;
  }

  async update(id: string, dto: UpdateRoleDto, user: any) {
    await this.findOne(id);

    const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ');

    // Check for name conflicts
    if (dto.name) {
      const existing = await this.prisma.role.findFirst({
        where: {
          id: { not: id },
          name: dto.name,
          deletedAt: null,
        },
      });

      if (existing) {
        throw new ConflictException('Role with this name already exists');
      }
    }

    // Validate parent role if provided
    if (dto.parentRoleId) {
      const parentRole = await this.prisma.role.findFirst({
        where: { id: dto.parentRoleId, deletedAt: null },
      });

      if (!parentRole) {
        throw new NotFoundException('Parent role not found');
      }

      // Prevent self-reference
      if (dto.parentRoleId === id) {
        throw new BadRequestException('Role cannot be its own parent');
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

  async remove(id: string) {
    const role = await this.findOne(id);

    // Check if role has children
    if (role.childRoles && role.childRoles.length > 0) {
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

    // Verify all permissions exist
    const permissions = await this.prisma.permission.findMany({
      where: {
        id: { in: dto.permissionIds },
        deletedAt: null,
      },
    });

    if (permissions.length !== dto.permissionIds.length) {
      throw new NotFoundException('One or more permissions not found');
    }

    // Delete existing role permissions
    await this.prisma.rolePermission.deleteMany({
      where: { roleId: id },
    });

    // Create new role permissions
    const rolePermissions = dto.permissionIds.map((permissionId) => ({
      roleId: id,
      permissionId,
    }));

    await this.prisma.rolePermission.createMany({
      data: rolePermissions,
    });

    return this.getPermissions(id);
  }

  async getPermissions(id: string) {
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
}
