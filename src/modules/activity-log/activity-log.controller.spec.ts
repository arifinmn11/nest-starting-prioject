import { Test, TestingModule } from '@nestjs/testing';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ActivityLogController } from './activity-log.controller';
import { ActivityLogService } from './activity-log.service';
import { ActivityLogResponseDto } from './dto/activity-log-response.dto';
import { QueryActivityLogDto } from './dto/query-activity-log.dto';

const mockActivityLog = {
  id: 'log-1',
  userId: 'user-1',
  action: 'create',
  entity: 'Post',
  entityId: 'post-1',
  metadata: { title: 'My Post' },
  createdAt: new Date('2024-01-01'),
  user: {
    id: 'user-1',
    email: 'john@example.com',
    firstName: 'John',
    lastName: 'Doe',
    // Should be stripped:
    password: 'hashed',
    isActive: true,
  },
};

const mockPaginatedResult = {
  data: [mockActivityLog],
  meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
};

const mockActivityLogService = {
  findAll: jest.fn(),
  findOne: jest.fn(),
};

describe('ActivityLogController', () => {
  let controller: ActivityLogController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ActivityLogController],
      providers: [
        { provide: ActivityLogService, useValue: mockActivityLogService },
      ],
    })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ActivityLogController>(ActivityLogController);
    jest.clearAllMocks();
    mockActivityLogService.findAll.mockResolvedValue(mockPaginatedResult);
    mockActivityLogService.findOne.mockResolvedValue(mockActivityLog);
  });

  describe('findAll', () => {
    it('should return paginated activity logs', async () => {
      const query: QueryActivityLogDto = {};
      const result = await controller.findAll(query);

      expect(mockActivityLogService.findAll).toHaveBeenCalledWith(query);
      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
      expect(result.data[0]).toBeInstanceOf(ActivityLogResponseDto);
    });

    it('should expose action, entity, metadata', async () => {
      const result = await controller.findAll({});
      const log = result.data[0];

      expect(log.action).toBe('create');
      expect(log.entity).toBe('Post');
      expect(log.metadata).toEqual({ title: 'My Post' });
    });

    it('should expose nested user without sensitive fields', async () => {
      const result = await controller.findAll({});
      const user = result.data[0].user;

      expect(user?.email).toBe('john@example.com');
      expect((user as any)?.password).toBeUndefined();
      expect((user as any)?.isActive).toBeUndefined();
    });
  });

  describe('findOne', () => {
    it('should return ActivityLogResponseDto for valid id', async () => {
      const result = await controller.findOne('log-1');

      expect(mockActivityLogService.findOne).toHaveBeenCalledWith('log-1');
      expect(result).toBeInstanceOf(ActivityLogResponseDto);
      expect(result.id).toBe('log-1');
    });

    it('should expose correct fields on single log', async () => {
      const result = await controller.findOne('log-1');

      expect(result.action).toBe('create');
      expect(result.entityId).toBe('post-1');
      expect(result.createdAt).toBeInstanceOf(Date);
    });
  });
});
