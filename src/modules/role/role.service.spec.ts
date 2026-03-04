import { Test, TestingModule } from '@nestjs/testing';
import { RoleService } from './role.service';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import {
  NotFoundException,
  ValidationException,
  BadRequestException,
} from '../../common/exceptions';

// ─── Fixtures ─────────────────────────────────────────────────────────────────
const mockUser = { id: 'user-1', firstName: 'Admin', lastName: 'User' };

const baseRole = {
  id: 'role-1',
  name: 'ADMIN',
  description: 'Admin role',
  level: 800,
  parentRoleId: null,
  parentRole: null,
  childRoles: [],
  _count: { users: 2, permissions: 5 },
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  deletedAt: null,
  createdBy: null,
  updatedBy: null,
};

const parentRole = {
  ...baseRole,
  id: 'parent-1',
  name: 'SUPER_ADMIN',
  level: 900,
};

const mockPermission = {
  id: 'perm-1',
  name: 'posts:create',
  resource: 'posts',
  action: 'create',
  description: null,
  deletedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

// ─── Mock Prisma ──────────────────────────────────────────────────────────────
const mockPrisma = {
  role: {
    create: jest.fn(),
    findMany: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
    findUnique: jest.fn(), // Added findUnique as per instruction
  },
  permission: {
    findMany: jest.fn(),
  },
  rolePermission: {
    deleteMany: jest.fn(),
    createMany: jest.fn(),
    findMany: jest.fn(),
  },
};

// ─── Test Suite ───────────────────────────────────────────────────────────────
describe('RoleService', () => {
  let service: RoleService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoleService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<RoleService>(RoleService);
    jest.clearAllMocks();
  });

  // ───────────────────────────── create ────────────────────────────────────────
  describe('create', () => {
    it('should create a role successfully', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(null); // no duplicate
      mockPrisma.role.create.mockResolvedValue(baseRole);

      const dto: CreateRoleDto = { name: 'ADMIN', level: 800 };
      const result = await service.create(dto, mockUser);

      expect(mockPrisma.role.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ name: 'ADMIN' }),
          include: { parentRole: true },
        }),
      );
      expect(result.name).toBe('ADMIN');
    });

    it('should throw ValidationException if role name already exists', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(baseRole); // duplicate found

      await expect(
        service.create({ name: 'ADMIN', level: 800 }, mockUser),
      ).rejects.toThrow(ValidationException);
      expect(mockPrisma.role.create).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException if parentRoleId does not exist', async () => {
      mockPrisma.role.findFirst
        .mockResolvedValueOnce(null) // no duplicate name
        .mockResolvedValueOnce(null); // parent not found

      await expect(
        service.create(
          { name: 'EDITOR', level: 500, parentRoleId: 'nonexistent' },
          mockUser,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if child level >= parent level', async () => {
      mockPrisma.role.findFirst
        .mockResolvedValueOnce(null) // no duplicate name
        .mockResolvedValueOnce(parentRole); // parent found (level 900)

      // Providing level 900 which is NOT lower than parent (900) → should throw
      await expect(
        service.create(
          { name: 'SAME_LEVEL', level: 900, parentRoleId: 'parent-1' },
          mockUser,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should create successfully with valid parentRoleId and lower level', async () => {
      mockPrisma.role.findFirst
        .mockResolvedValueOnce(null) // no duplicate
        .mockResolvedValueOnce(parentRole); // parent found (level 900)
      mockPrisma.role.create.mockResolvedValue({
        ...baseRole,
        parentRoleId: 'parent-1',
      });

      const result = await service.create(
        { name: 'EDITOR', level: 500, parentRoleId: 'parent-1' },
        mockUser,
      );

      expect(result.id).toBe('role-1');
    });
  });

  // ───────────────────────────── findAll ───────────────────────────────────────
  describe('findAll', () => {
    it('should return paginated roles', async () => {
      mockPrisma.role.findMany.mockResolvedValue([baseRole]);
      mockPrisma.role.count.mockResolvedValue(1);

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
      expect(result.meta.page).toBe(1);
    });

    it('should apply search filter using OR clause', async () => {
      mockPrisma.role.findMany.mockResolvedValue([]);
      mockPrisma.role.count.mockResolvedValue(0);

      await service.findAll({ search: 'admin' });

      expect(mockPrisma.role.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.arrayContaining([
              { name: { contains: 'admin', mode: 'insensitive' } },
              { description: { contains: 'admin', mode: 'insensitive' } },
            ]),
          }),
        }),
      );
    });

    it('should apply minLevel filter', async () => {
      mockPrisma.role.findMany.mockResolvedValue([]);
      mockPrisma.role.count.mockResolvedValue(0);

      await service.findAll({ minLevel: 500 });

      expect(mockPrisma.role.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            level: expect.objectContaining({ gte: 500 }),
          }),
        }),
      );
    });

    it('should apply maxLevel filter', async () => {
      mockPrisma.role.findMany.mockResolvedValue([]);
      mockPrisma.role.count.mockResolvedValue(0);

      await service.findAll({ maxLevel: 800 });

      expect(mockPrisma.role.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            level: expect.objectContaining({ lte: 800 }),
          }),
        }),
      );
    });

    it('should apply both minLevel and maxLevel together', async () => {
      mockPrisma.role.findMany.mockResolvedValue([]);
      mockPrisma.role.count.mockResolvedValue(0);

      await service.findAll({ minLevel: 200, maxLevel: 800 });

      expect(mockPrisma.role.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            level: { gte: 200, lte: 800 },
          }),
        }),
      );
    });

    it('should use default page=1 limit=10 when not provided', async () => {
      mockPrisma.role.findMany.mockResolvedValue([baseRole]);
      mockPrisma.role.count.mockResolvedValue(1);

      const result = await service.findAll({});

      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
    });

    it('should sort by name ascending when sortBy=name&sortOrder=asc', async () => {
      mockPrisma.role.findMany.mockResolvedValue([]);
      mockPrisma.role.count.mockResolvedValue(0);

      await service.findAll({ sortBy: 'name', sortOrder: 'asc' as any });

      expect(mockPrisma.role.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { name: 'asc' },
        }),
      );
    });

    it('should fall back to default level sort when invalid sortBy is provided', async () => {
      mockPrisma.role.findMany.mockResolvedValue([]);
      mockPrisma.role.count.mockResolvedValue(0);

      await service.findAll({
        sortBy: 'invalidField',
        sortOrder: 'desc' as any,
      });

      expect(mockPrisma.role.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { level: 'desc' },
        }),
      );
    });
  });

  // ───────────────────────────── findOne ───────────────────────────────────────
  describe('findOne', () => {
    it('should return a role by id', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(baseRole);

      const result = await service.findOne('role-1');

      expect(mockPrisma.role.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'role-1', deletedAt: null },
          include: expect.objectContaining({
            parentRole: true,
            childRoles: true,
          }),
        }),
      );
      expect(result.id).toBe('role-1');
    });

    it('should throw NotFoundException when role not found', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ───────────────────────────── update ────────────────────────────────────────
  describe('update', () => {
    it('should update a role successfully (no name, no parentRoleId)', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(baseRole); // findOne
      mockPrisma.role.update.mockResolvedValue({
        ...baseRole,
        description: 'Updated',
      });

      const dto: UpdateRoleDto = { description: 'Updated' };
      const result = await service.update('role-1', dto, mockUser);

      expect(mockPrisma.role.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'role-1' },
          data: expect.objectContaining({ updatedBy: 'Admin User' }),
          include: { parentRole: true },
        }),
      );
      expect(result.description).toBe('Updated');
    });

    it('should throw NotFoundException when role to update not found', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(null);

      await expect(service.update('nonexistent', {}, mockUser)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ValidationException when new name already used by another role', async () => {
      mockPrisma.role.findFirst
        .mockResolvedValueOnce(baseRole) // Exists (findOne)
        .mockResolvedValueOnce({ id: 'role-2', name: 'EDITOR' }); // Name conflict

      await expect(
        service.update('role-1', { name: 'EDITOR' }, mockUser),
      ).rejects.toThrow(ValidationException);
    });

    it('should NOT throw ValidationException when name is unique', async () => {
      mockPrisma.role.findFirst
        .mockResolvedValueOnce(baseRole) // findOne success
        .mockResolvedValueOnce(null); // no conflict
      mockPrisma.role.update.mockResolvedValue({
        ...baseRole,
        name: 'MODERATOR',
      });

      const result = await service.update(
        'role-1',
        { name: 'MODERATOR' },
        mockUser,
      );

      expect(mockPrisma.role.findFirst).toHaveBeenCalledWith({
        where: { name: 'MODERATOR', id: { not: 'role-1' }, deletedAt: null },
      });
      expect(result.name).toBe('MODERATOR');
    });

    it('should throw NotFoundException when parentRoleId does not exist', async () => {
      mockPrisma.role.findFirst
        .mockResolvedValueOnce(baseRole) // findOne success
        .mockResolvedValueOnce(null); // parent not found

      await expect(
        service.update('role-1', { parentRoleId: 'bad-parent' }, mockUser),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when role sets itself as parent', async () => {
      mockPrisma.role.findFirst
        .mockResolvedValueOnce(baseRole) // findOne success
        .mockResolvedValueOnce(parentRole); // parent "found"

      // dto.parentRoleId === id
      await expect(
        service.update('role-1', { parentRoleId: 'role-1' }, mockUser),
      ).rejects.toThrow(BadRequestException);
    });

    it('should update with valid parentRoleId', async () => {
      mockPrisma.role.findFirst
        .mockResolvedValueOnce(baseRole) // findOne success
        .mockResolvedValueOnce(parentRole); // parent found
      mockPrisma.role.update.mockResolvedValue({
        ...baseRole,
        parentRoleId: 'parent-1',
      });

      const result = await service.update(
        'role-1',
        { parentRoleId: 'parent-1' },
        mockUser,
      );

      expect(result.parentRoleId).toBe('parent-1');
    });
  });

  // ───────────────────────────── remove ────────────────────────────────────────
  describe('remove', () => {
    it('should soft-delete a role with no child roles', async () => {
      mockPrisma.role.findFirst.mockResolvedValue({
        ...baseRole,
        childRoles: [],
      });
      mockPrisma.role.update.mockResolvedValue({
        ...baseRole,
        deletedAt: new Date(),
      });

      await service.remove('role-1');

      expect(mockPrisma.role.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'role-1' },
          data: expect.objectContaining({ deletedAt: expect.any(Date) }),
        }),
      );
    });

    it('should throw NotFoundException when role not found', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(null);

      await expect(service.remove('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException when role still has child roles', async () => {
      mockPrisma.role.findFirst.mockResolvedValue({
        ...baseRole,
        childRoles: [{ id: 'child-1', name: 'CHILD' }],
      });

      await expect(service.remove('role-1')).rejects.toThrow(
        BadRequestException,
      );
      expect(mockPrisma.role.update).not.toHaveBeenCalled();
    });
  });

  // ───────────────────────────── assignPermissions ─────────────────────────────
  describe('assignPermissions', () => {
    it('should assign permissions to a role and return them', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(baseRole);
      mockPrisma.permission.findMany.mockResolvedValue([mockPermission]);
      mockPrisma.rolePermission.deleteMany.mockResolvedValue({ count: 0 });
      mockPrisma.rolePermission.createMany.mockResolvedValue({ count: 1 });
      // getPermissions call inside assignPermissions
      mockPrisma.role.findFirst.mockResolvedValue(baseRole); // second findOne
      mockPrisma.rolePermission.findMany.mockResolvedValue([
        { permission: mockPermission },
      ]);

      const dto: AssignPermissionsDto = { permissionIds: ['perm-1'] };
      const result = await service.assignPermissions('role-1', dto);

      expect(mockPrisma.rolePermission.deleteMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { roleId: 'role-1' } }),
      );
      expect(mockPrisma.rolePermission.createMany).toHaveBeenCalledWith(
        expect.objectContaining({
          data: [{ roleId: 'role-1', permissionId: 'perm-1' }],
        }),
      );
      expect(result.roleId).toBe('role-1');
      expect(result.permissions).toHaveLength(1);
      expect(result.permissions[0].name).toBe('posts:create');
    });

    it('should throw NotFoundException if provided permission id does not exist', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(baseRole);
      mockPrisma.permission.findMany.mockResolvedValue([]); // empty — none found

      await expect(
        service.assignPermissions('role-1', { permissionIds: ['bad-id'] }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw if partial permissions found (mismatch count)', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(baseRole);
      // Only 1 found out of 2 requested
      mockPrisma.permission.findMany.mockResolvedValue([mockPermission]);

      await expect(
        service.assignPermissions('role-1', {
          permissionIds: ['perm-1', 'perm-missing'],
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ───────────────────────────── getPermissions ────────────────────────────────
  describe('getPermissions', () => {
    it('should return permissions list for a role', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(baseRole);
      mockPrisma.rolePermission.findMany.mockResolvedValue([
        { permission: mockPermission },
        { permission: { ...mockPermission, id: 'perm-2', name: 'posts:read' } },
      ]);

      const result = await service.getPermissions('role-1');

      expect(result.roleId).toBe('role-1');
      expect(result.permissions).toHaveLength(2);
      expect(result.permissions[0].name).toBe('posts:create');
    });

    it('should return empty permissions list when role has none', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(baseRole);
      mockPrisma.rolePermission.findMany.mockResolvedValue([]);

      const result = await service.getPermissions('role-1');

      expect(result.permissions).toHaveLength(0);
    });

    it('should throw NotFoundException when role not found', async () => {
      mockPrisma.role.findFirst.mockResolvedValue(null);

      await expect(service.getPermissions('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
