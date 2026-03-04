import { Test, TestingModule } from '@nestjs/testing';
import { CommentController } from './comment.controller';
import { CommentService } from './comment.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

const mockUser = { id: 'user-1', firstName: 'John', lastName: 'Doe' };

const mockComment = {
    id: 'comment-1',
    content: 'Great post!',
    postId: 'post-1',
    parentId: null,
    userId: 'user-1',
    isApproved: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    createdBy: 'John Doe',
    updatedBy: 'John Doe',
};

const mockCommentService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    approve: jest.fn(),
    remove: jest.fn(),
};

describe('CommentController', () => {
    let controller: CommentController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [CommentController],
            providers: [
                { provide: CommentService, useValue: mockCommentService },
                { provide: Reflector, useValue: { get: jest.fn() } },
                { provide: PrismaService, useValue: {} },
            ],
        })
            .overrideGuard(PermissionsGuard)
            .useValue({ canActivate: () => true })
            .compile();

        controller = module.get<CommentController>(CommentController);
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should create and return a comment response', async () => {
            mockCommentService.create.mockResolvedValue(mockComment);
            const dto: CreateCommentDto = { content: 'Great', postId: 'post-1' };

            const result = await controller.create(dto, mockUser);

            expect(mockCommentService.create).toHaveBeenCalledWith(dto, mockUser);
            expect(result.id).toBe('comment-1');
        });
    });

    describe('findAll', () => {
        it('should return paginated comments', async () => {
            mockCommentService.findAll.mockResolvedValue({
                data: [mockComment],
                meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
            });

            const result = await controller.findAll({ page: 1, limit: 10 });

            expect(mockCommentService.findAll).toHaveBeenCalledWith({ page: 1, limit: 10 });
            expect(result.data).toHaveLength(1);
        });
    });

    describe('findOne', () => {
        it('should return a single comment', async () => {
            mockCommentService.findOne.mockResolvedValue(mockComment);

            const result = await controller.findOne('comment-1');

            expect(mockCommentService.findOne).toHaveBeenCalledWith('comment-1');
            expect(result.id).toBe('comment-1');
        });
    });

    describe('update', () => {
        it('should update and return the comment', async () => {
            mockCommentService.update.mockResolvedValue({ ...mockComment, content: 'Updated' });
            const dto: UpdateCommentDto = { content: 'Updated' };

            const result = await controller.update('comment-1', dto, mockUser);

            expect(mockCommentService.update).toHaveBeenCalledWith('comment-1', dto, mockUser);
            expect(result.content).toBe('Updated');
        });
    });

    describe('approve', () => {
        it('should toggle approval state and return comment', async () => {
            mockCommentService.approve.mockResolvedValue({ ...mockComment, isApproved: true });

            const result = await controller.approve('comment-1', mockUser);

            expect(mockCommentService.approve).toHaveBeenCalledWith('comment-1', mockUser);
            expect(result.isApproved).toBe(true);
        });
    });

    describe('remove', () => {
        it('should soft delete the comment', async () => {
            mockCommentService.remove.mockResolvedValue(undefined);

            await controller.remove('comment-1');

            expect(mockCommentService.remove).toHaveBeenCalledWith('comment-1');
        });
    });
});
