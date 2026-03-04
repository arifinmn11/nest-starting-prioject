import { Test, TestingModule } from '@nestjs/testing';
import { PostService } from './post.service';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { QueryPostDto } from './dto/query-post.dto';
import { ConfigService } from '@nestjs/config';
import { NotFoundException, ConflictException } from '../../common/exceptions';

const mockUser = { id: 'user-1', firstName: 'John', lastName: 'Doe' };

const mockPost = {
  id: 'post-1',
  title: 'Test Post',
  content: 'Test content',
  published: false,
  authorId: 'user-1',
  author: {
    id: 'user-1',
    email: 'john@example.com',
    firstName: 'John',
    lastName: 'Doe',
  },
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  deletedAt: null,
  createdBy: 'John Doe',
  updatedBy: 'John Doe',
};

const mockPrisma = {
  post: {
    create: jest.fn(),
    findMany: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
  },
};

describe('PostService', () => {
  let service: PostService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostService,
        { provide: PrismaService, useValue: mockPrisma },
        {
          provide: ConfigService,
          useValue: { get: jest.fn().mockReturnValue('http://localhost') },
        },
      ],
    }).compile();

    service = module.get<PostService>(PostService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create and return a post', async () => {
      mockPrisma.post.create.mockResolvedValue(mockPost);
      const dto: CreatePostDto = {
        title: 'Test Post',
        content: 'Test content',
      };

      const result = await service.create(dto, mockUser);

      expect(mockPrisma.post.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          title: dto.title,
          content: dto.content,
          authorId: mockUser.id,
          createdBy: 'John Doe',
          updatedBy: 'John Doe',
        }),
        include: expect.any(Object),
      });
      expect(result.id).toBe('post-1');
    });
  });

  describe('findAll', () => {
    it('should return paginated posts', async () => {
      mockPrisma.post.findMany.mockResolvedValue([mockPost]);
      mockPrisma.post.count.mockResolvedValue(1);
      const query: QueryPostDto = { page: 1, limit: 10 };

      const result = await service.findAll(query);

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
      expect(result.meta.page).toBe(1);
    });

    it('should apply search filter', async () => {
      mockPrisma.post.findMany.mockResolvedValue([]);
      mockPrisma.post.count.mockResolvedValue(0);

      await service.findAll({ search: 'NestJS' });

      expect(mockPrisma.post.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ OR: expect.any(Array) }),
        }),
      );
    });

    it('should apply published filter', async () => {
      mockPrisma.post.findMany.mockResolvedValue([]);
      mockPrisma.post.count.mockResolvedValue(0);

      await service.findAll({ published: true });

      expect(mockPrisma.post.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ published: true }),
        }),
      );
    });

    it('should sort by title ascending when sortBy=title&sortOrder=asc', async () => {
      mockPrisma.post.findMany.mockResolvedValue([]);
      mockPrisma.post.count.mockResolvedValue(0);

      await service.findAll({ sortBy: 'title', sortOrder: 'asc' as any });

      expect(mockPrisma.post.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { title: 'asc' },
        }),
      );
    });

    it('should fall back to default createdAt when invalid sortBy is provided', async () => {
      mockPrisma.post.findMany.mockResolvedValue([]);
      mockPrisma.post.count.mockResolvedValue(0);

      await service.findAll({
        sortBy: 'nonexistentField',
        sortOrder: 'desc' as any,
      });

      expect(mockPrisma.post.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { createdAt: 'desc' },
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return a post by id', async () => {
      mockPrisma.post.findFirst.mockResolvedValue(mockPost);

      const result = await service.findOne('post-1');

      expect(mockPrisma.post.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'post-1', deletedAt: null } }),
      );
      expect(result.id).toBe('post-1');
    });

    it('should throw NotFoundException when post not found', async () => {
      mockPrisma.post.findFirst.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update and return a post', async () => {
      mockPrisma.post.findFirst.mockResolvedValue(mockPost);
      mockPrisma.post.update.mockResolvedValue({
        ...mockPost,
        title: 'Updated',
      });

      const result = await service.update(
        'post-1',
        { title: 'Updated' },
        mockUser,
      );

      expect(mockPrisma.post.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'post-1' },
          data: expect.objectContaining({
            title: 'Updated',
            updatedBy: 'John Doe',
          }),
        }),
      );
      expect(result.title).toBe('Updated');
    });

    it('should throw NotFoundException when post not found on update', async () => {
      mockPrisma.post.findFirst.mockResolvedValue(null);

      await expect(service.update('nonexistent', {}, mockUser)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should soft-delete a post by setting deletedAt', async () => {
      mockPrisma.post.findFirst.mockResolvedValue(mockPost);
      mockPrisma.post.update.mockResolvedValue({
        ...mockPost,
        deletedAt: new Date(),
      });

      await service.remove('post-1', mockUser);

      expect(mockPrisma.post.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'post-1' },
          data: expect.objectContaining({ deletedAt: expect.any(Date) }),
        }),
      );
    });
  });

  describe('togglePublish', () => {
    it('should toggle published status from false to true', async () => {
      mockPrisma.post.findFirst.mockResolvedValue({
        ...mockPost,
        published: false,
      });
      mockPrisma.post.update.mockResolvedValue({
        ...mockPost,
        published: true,
      });

      const result = await service.togglePublish('post-1', mockUser);

      expect(mockPrisma.post.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ published: true }),
        }),
      );
    });

    it('should toggle published status from true to false', async () => {
      mockPrisma.post.findFirst.mockResolvedValue({
        ...mockPost,
        published: true,
      });
      mockPrisma.post.update.mockResolvedValue({
        ...mockPost,
        published: false,
      });

      const result = await service.togglePublish('post-1', mockUser);

      expect(mockPrisma.post.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ published: false }),
        }),
      );
    });
  });
});
