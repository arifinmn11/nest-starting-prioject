import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import {
  ConflictException,
  UnauthorizedException,
  NotFoundException,
} from '../../common/exceptions';
import { PasswordUtil } from '../../common/utils/password.util';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    @InjectQueue('activity-log') private activityLogQueue: Queue,
  ) {}

  async register(dto: RegisterDto) {
    // Check if user exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await PasswordUtil.hash(dto.password);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashedPassword,
        firstName: dto.firstName,
        lastName: dto.lastName,
      },
    });

    // Assign default USER role
    const userRole = await this.prisma.role.findUnique({
      where: { name: 'USER' },
    });

    if (userRole) {
      await this.prisma.userRole.create({
        data: {
          userId: user.id,
          roleId: userRole.id,
        },
      });
    }

    // Log activity
    await this.activityLogQueue.add('log', {
      userId: user.id,
      action: 'register',
      entity: 'User',
      entityId: user.id,
      metadata: { email: user.email },
    });

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.email);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    // Find user
    const user = await this.prisma.user.findFirst({
      where: {
        email: dto.email,
        deletedAt: null,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('User account is inactive');
    }

    // Verify password
    const isPasswordValid = await PasswordUtil.compare(
      dto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.email);

    // Log activity
    await this.activityLogQueue.add('log', {
      userId: user.id,
      action: 'login',
      entity: 'User',
      entityId: user.id,
      metadata: { email: user.email },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      ...tokens,
    };
  }

  async logout(userId: string, refreshToken: string) {
    // Revoke refresh token
    await this.prisma.refreshToken.updateMany({
      where: {
        userId,
        token: refreshToken,
      },
      data: {
        isRevoked: true,
      },
    });

    // Log activity
    await this.activityLogQueue.add('log', {
      userId,
      action: 'logout',
      entity: 'User',
      entityId: userId,
    });

    return { message: 'Logged out successfully' };
  }

  async refresh(refreshToken: string) {
    // Find refresh token
    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!storedToken || storedToken.isRevoked) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (new Date() > storedToken.expiresAt) {
      throw new UnauthorizedException('Refresh token expired');
    }

    // Revoke old token (rotation)
    await this.prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { isRevoked: true },
    });

    // Generate new tokens
    const tokens = await this.generateTokens(
      storedToken.user.id,
      storedToken.user.email,
    );

    return tokens;
  }

  // ─── Get menu access for logged-in user ──────────────────────────────────────

  async getMenus(userId: string) {
    // Load user roles + permissions AND the menu table in parallel
    const [userRoles, allMenus] = await Promise.all([
      this.prisma.userRole.findMany({
        where: { userId },
        include: {
          role: {
            select: {
              name: true,
              level: true,
              deletedAt: true,
              permissions: {
                include: {
                  permission: {
                    select: {
                      name: true,
                      resource: true,
                      action: true,
                      deletedAt: true,
                    },
                  },
                },
              },
            },
          },
        },
      }),
      this.prisma.menu.findMany({
        where: { isActive: true, deletedAt: null },
        orderBy: { order: 'asc' },
      }),
    ]);

    // Build Menu lookup map: resource → menu metadata
    const menuByResource = new Map(allMenus.map((m) => [m.resource, m]));

    // Filter soft-deleted roles, sort by level desc
    const activeRoles = userRoles
      .map((ur) => ur.role)
      .filter((role) => !role.deletedAt)
      .sort((a, b) => b.level - a.level);

    const roleNames = [...new Set(activeRoles.map((r) => r.name))];

    // Deduplicate permissions across roles
    const permissionMap = new Map<
      string,
      { resource: string; action: string }
    >();

    for (const role of activeRoles) {
      for (const rp of role.permissions) {
        const p = rp.permission;
        if (!p.deletedAt && !permissionMap.has(p.name)) {
          permissionMap.set(p.name, { resource: p.resource, action: p.action });
        }
      }
    }

    // Group actions by resource
    const resourceMap = new Map<string, Set<string>>();
    for (const { resource, action } of permissionMap.values()) {
      if (!resourceMap.has(resource)) resourceMap.set(resource, new Set());
      resourceMap.get(resource)!.add(action);
    }

    const ACTION_ORDER = ['read', 'create', 'update', 'delete'];
    const sortActions = (actions: string[]) =>
      actions.sort(
        (a, b) =>
          (ACTION_ORDER.indexOf(a) === -1 ? 99 : ACTION_ORDER.indexOf(a)) -
          (ACTION_ORDER.indexOf(b) === -1 ? 99 : ACTION_ORDER.indexOf(b)),
      );
    const fallbackLabel = (r: string) =>
      r
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');

    const menus = [...resourceMap.entries()]
      .sort(([a], [b]) => {
        const orderA = menuByResource.get(a)?.order ?? 999;
        const orderB = menuByResource.get(b)?.order ?? 999;
        return orderA !== orderB ? orderA - orderB : a.localeCompare(b);
      })
      .map(([resource, actionsSet]) => {
        const m = menuByResource.get(resource);
        return {
          resource,
          name: m?.name ?? fallbackLabel(resource),
          icon: m?.icon ?? 'circle',
          route: m?.route ?? `/${resource}`,
          actions: sortActions([...actionsSet]),
        };
      });

    return {
      menus,
      permissions: [...permissionMap.keys()].sort(),
      roles: roleNames,
    };
  }

  private async generateTokens(userId: string, email: string) {
    const payload = { sub: userId, email };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret:
          this.configService.get<string>('jwt.secret') || 'default-secret',
        expiresIn: this.configService.get<string>('jwt.expiresIn') || '15m',
      } as any),
      this.jwtService.signAsync(payload, {
        secret:
          this.configService.get<string>('jwt.refreshSecret') ||
          'default-refresh-secret',
        expiresIn:
          this.configService.get<string>('jwt.refreshExpiresIn') || '7d',
      } as any),
    ]);

    // Store refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await this.prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId,
        expiresAt,
      },
    });

    return {
      accessToken,
      refreshToken,
    };
  }
}
