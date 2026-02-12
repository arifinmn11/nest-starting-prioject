import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { ForbiddenException } from '../exceptions';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Get user roles with hierarchy
    const userRoles = await this.getUserRolesWithHierarchy(user.id);

    // Check if user has any of the required roles
    const hasRole = requiredRoles.some((role) => userRoles.includes(role));

    if (!hasRole) {
      throw new ForbiddenException(
        `User does not have required roles: ${requiredRoles.join(', ')}`,
        'INSUFFICIENT_ROLES',
      );
    }

    return true;
  }

  private async getUserRolesWithHierarchy(userId: string): Promise<string[]> {
    const userRoles = await this.prisma.userRole.findMany({
      where: { userId },
      include: {
        role: {
          include: {
            parentRole: true,
          },
        },
      },
    });

    const roles: string[] = [];

    for (const userRole of userRoles) {
      roles.push(userRole.role.name);

      // Add parent roles (hierarchy)
      let currentRole = userRole.role;
      while (currentRole.parentRole) {
        roles.push(currentRole.parentRole.name);
        currentRole = currentRole.parentRole as any;
      }
    }

    return [...new Set(roles)]; // Remove duplicates
  }
}
