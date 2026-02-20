import { Test, TestingModule } from '@nestjs/testing';
import { ActivityLogService } from './activity-log.service';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { NotFoundException } from '../../common/exceptions';

const mockLog = {
  id: 'log-1',
  userId: 'user-1',
  action: 'create',
  entity: 'Post',
  entityId: 'post-1',
  metadata: { title: 'Test' },
  createdAt: new Date('2024-01-01'),
  user: {
    id: 'user-1',
    email: 'john@example.com',
    firstName: 'John',
    lastName: 'Doe',
  },
};

const mockPrisma = {
  activityLog: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    count: jest.fn(),
  },
};

describe('ActivityLogService', () => {
  let service: ActivityLogService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ActivityLogService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<ActivityLogService>(ActivityLogService);
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return paginated activity logs', async () => {
      mockPrisma.activityLog.findMany.mockResolvedValue([mockLog]);
      mockPrisma.activityLog.count.mockResolvedValue(1);

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
      expect(result.data[0].action).toBe('create');
    });

    it('should filter by userId', async () => {
      mockPrisma.activityLog.findMany.mockResolvedValue([]);
      mockPrisma.activityLog.count.mockResolvedValue(0);

      await service.findAll({ userId: 'user-1' });

      expect(mockPrisma.activityLog.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ userId: 'user-1' }),
        }),
      );
    });

    it('should filter by action', async () => {
      mockPrisma.activityLog.findMany.mockResolvedValue([]);
      mockPrisma.activityLog.count.mockResolvedValue(0);

      await service.findAll({ action: 'login' });

      expect(mockPrisma.activityLog.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ action: 'login' }),
        }),
      );
    });

    it('should filter by entity', async () => {
      mockPrisma.activityLog.findMany.mockResolvedValue([]);
      mockPrisma.activityLog.count.mockResolvedValue(0);

      await service.findAll({ entity: 'Post' });

      expect(mockPrisma.activityLog.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ entity: 'Post' }),
        }),
      );
    });

    it('should filter by date range', async () => {
      mockPrisma.activityLog.findMany.mockResolvedValue([]);
      mockPrisma.activityLog.count.mockResolvedValue(0);

      await service.findAll({ startDate: '2024-01-01', endDate: '2024-12-31' });

      expect(mockPrisma.activityLog.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            createdAt: expect.objectContaining({
              gte: expect.any(Date),
              lte: expect.any(Date),
            }),
          }),
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return activity log by id', async () => {
      mockPrisma.activityLog.findUnique.mockResolvedValue(mockLog);

      const result = await service.findOne('log-1');

      expect(mockPrisma.activityLog.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'log-1' } }),
      );
      expect(result.id).toBe('log-1');
      expect(result.entity).toBe('Post');
    });

    it('should throw NotFoundException when log not found', async () => {
      mockPrisma.activityLog.findUnique.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
