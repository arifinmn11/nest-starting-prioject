import { Test, TestingModule } from '@nestjs/testing';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { PostController } from './post.controller';
import { PostService } from './post.service';
import { PostResponseDto } from './dto/post-response.dto';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { QueryPostDto } from './dto/query-post.dto';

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

const mockPaginatedResult = {
  data: [mockPost],
  meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
};

const mockPostService = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
  togglePublish: jest.fn(),
};

describe('PostController', () => {
  let controller: PostController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PostController],
      providers: [{ provide: PostService, useValue: mockPostService }],
    })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<PostController>(PostController);
    jest.clearAllMocks();
    mockPostService.create.mockResolvedValue(mockPost);
    mockPostService.findAll.mockResolvedValue(mockPaginatedResult);
    mockPostService.findOne.mockResolvedValue(mockPost);
    mockPostService.update.mockResolvedValue(mockPost);
    mockPostService.remove.mockResolvedValue(undefined);
    mockPostService.togglePublish.mockResolvedValue({
      ...mockPost,
      published: true,
    });
  });

  describe('create', () => {
    it('should create a post and return a PostResponseDto', async () => {
      const dto: CreatePostDto = {
        title: 'Test Post',
        content: 'Test content',
      };
      const result = await controller.create(dto, mockUser);

      expect(mockPostService.create).toHaveBeenCalledWith(dto, mockUser);
      expect(result).toBeInstanceOf(PostResponseDto);
      expect(result.id).toBe('post-1');
      expect(result.title).toBe('Test Post');
    });

    it('should not expose internal audit fields', async () => {
      const dto: CreatePostDto = {
        title: 'Test Post',
        content: 'Test content',
      };
      const result = await controller.create(dto, mockUser);

      expect((result as any).deletedAt).toBeUndefined();
      expect((result as any).createdBy).toBeUndefined();
      expect((result as any).updatedBy).toBeUndefined();
    });
  });

  describe('findAll', () => {
    it('should return a paginated list with meta', async () => {
      const query: QueryPostDto = {};
      const result = await controller.findAll(query);

      expect(mockPostService.findAll).toHaveBeenCalledWith(query);
      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
      expect(result.data[0]).toBeInstanceOf(PostResponseDto);
    });

    it('should not expose internal fields in list items', async () => {
      const result = await controller.findAll({});
      const item = result.data[0];

      expect((item as any).deletedAt).toBeUndefined();
      expect((item as any).createdBy).toBeUndefined();
    });
  });

  describe('findOne', () => {
    it('should return a PostResponseDto for valid id', async () => {
      const result = await controller.findOne('post-1');

      expect(mockPostService.findOne).toHaveBeenCalledWith('post-1');
      expect(result).toBeInstanceOf(PostResponseDto);
      expect(result.id).toBe('post-1');
    });
  });

  describe('update', () => {
    it('should update a post and return a PostResponseDto', async () => {
      const dto: UpdatePostDto = { title: 'Updated Title' };
      const result = await controller.update('post-1', dto, mockUser);

      expect(mockPostService.update).toHaveBeenCalledWith(
        'post-1',
        dto,
        mockUser,
      );
      expect(result).toBeInstanceOf(PostResponseDto);
    });
  });

  describe('remove', () => {
    it('should call remove and return void', async () => {
      await expect(
        controller.remove('post-1', mockUser),
      ).resolves.toBeUndefined();
      expect(mockPostService.remove).toHaveBeenCalledWith('post-1', mockUser);
    });
  });

  describe('togglePublish', () => {
    it('should toggle published status and return a PostResponseDto', async () => {
      const result = await controller.togglePublish('post-1', mockUser);

      expect(mockPostService.togglePublish).toHaveBeenCalledWith(
        'post-1',
        mockUser,
      );
      expect(result).toBeInstanceOf(PostResponseDto);
      expect(result.published).toBe(true);
    });
  });
});
