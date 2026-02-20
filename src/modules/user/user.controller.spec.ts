import { Test, TestingModule } from '@nestjs/testing';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { UserResponseDto } from './dto/user-response.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';
import { AssignRolesDto } from './dto/assign-roles.dto';

const mockCurrentUser = { id: 'user-1', firstName: 'Admin', lastName: 'User' };

const mockUser = {
  id: 'user-2',
  email: 'jane@example.com',
  firstName: 'Jane',
  lastName: 'Smith',
  isActive: true,
  _count: { roles: 1, posts: 3 },
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  password: 'hashed_password',
  deletedAt: null,
  createdBy: 'Admin User',
  updatedBy: 'Admin User',
};

const mockPaginatedResult = {
  data: [mockUser],
  meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
};

const mockRole = {
  id: 'role-1',
  name: 'ADMIN',
  description: 'Admin role',
  level: 800,
};

const mockUserService = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
  assignRoles: jest.fn(),
  getRoles: jest.fn(),
};

describe('UserController', () => {
  let controller: UserController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [{ provide: UserService, useValue: mockUserService }],
    })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<UserController>(UserController);
    jest.clearAllMocks();
    mockUserService.create.mockResolvedValue(mockUser);
    mockUserService.findAll.mockResolvedValue(mockPaginatedResult);
    mockUserService.findOne.mockResolvedValue(mockUser);
    mockUserService.update.mockResolvedValue(mockUser);
    mockUserService.remove.mockResolvedValue(undefined);
    mockUserService.assignRoles.mockResolvedValue({
      userId: 'user-2',
      roles: [mockRole],
    });
    mockUserService.getRoles.mockResolvedValue({
      userId: 'user-2',
      roles: [mockRole],
    });
  });

  describe('create', () => {
    it('should create a user and return UserResponseDto', async () => {
      const dto: CreateUserDto = {
        email: 'jane@example.com',
        password: 'secret123',
        firstName: 'Jane',
        lastName: 'Smith',
      };
      const result = await controller.create(dto, mockCurrentUser);

      expect(mockUserService.create).toHaveBeenCalledWith(dto, mockCurrentUser);
      expect(result).toBeInstanceOf(UserResponseDto);
      expect(result.email).toBe('jane@example.com');
    });

    it('should NOT expose password or audit fields', async () => {
      const result = await controller.create(
        { email: 'jane@example.com', password: 'secret123' },
        mockCurrentUser,
      );

      expect((result as any).password).toBeUndefined();
      expect((result as any).deletedAt).toBeUndefined();
      expect((result as any).createdBy).toBeUndefined();
      expect((result as any).updatedBy).toBeUndefined();
    });
  });

  describe('findAll', () => {
    it('should return paginated user list', async () => {
      const result = await controller.findAll({} as QueryUserDto);

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
      expect(result.data[0]).toBeInstanceOf(UserResponseDto);
    });

    it('should not expose password in list', async () => {
      const result = await controller.findAll({} as QueryUserDto);
      expect((result.data[0] as any).password).toBeUndefined();
    });
  });

  describe('findOne', () => {
    it('should return UserResponseDto for valid id', async () => {
      const result = await controller.findOne('user-2');

      expect(mockUserService.findOne).toHaveBeenCalledWith('user-2');
      expect(result).toBeInstanceOf(UserResponseDto);
    });
  });

  describe('update', () => {
    it('should update and return UserResponseDto', async () => {
      const dto: UpdateUserDto = { firstName: 'Janet' };
      const result = await controller.update('user-2', dto, mockCurrentUser);

      expect(mockUserService.update).toHaveBeenCalledWith(
        'user-2',
        dto,
        mockCurrentUser,
      );
      expect(result).toBeInstanceOf(UserResponseDto);
    });
  });

  describe('remove', () => {
    it('should call remove and return void', async () => {
      await expect(controller.remove('user-2')).resolves.toBeUndefined();
      expect(mockUserService.remove).toHaveBeenCalledWith('user-2');
    });
  });

  describe('assignRoles', () => {
    it('should assign roles and return roles dto', async () => {
      const dto: AssignRolesDto = { roleIds: ['role-1'] };
      const result = await controller.assignRoles('user-2', dto);

      expect(mockUserService.assignRoles).toHaveBeenCalledWith('user-2', dto);
      expect(result.userId).toBe('user-2');
      expect(result.roles).toHaveLength(1);
      expect(result.roles[0].name).toBe('ADMIN');
    });
  });

  describe('getRoles', () => {
    it('should return roles for a user', async () => {
      const result = await controller.getRoles('user-2');

      expect(result.userId).toBe('user-2');
      expect(result.roles[0].level).toBe(800);
    });
  });
});
