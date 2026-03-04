import { Test, TestingModule } from '@nestjs/testing';
import { CommentService } from './comment.service';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { NotFoundException } from '../../common/exceptions';

const mockUser = { id: 'user-1', firstName: 'John', lastName: 'Doe', email: 'john@example.com' };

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

const mockPrisma = {
    post: { findFirst: jest.fn() },
    comment: {
        findFirst: jest.fn(),
        create: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        update: jest.fn(),
    },
};

describe('CommentService', () => {
    let service: CommentService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                CommentService,
                { provide: PrismaService, useValue: mockPrisma },
            ],
        }).compile();

        service = module.get<CommentService>(CommentService);
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should create a comment', async () => {
            mockPrisma.post.findFirst.mockResolvedValue({ id: 'post-1' });
            mockPrisma.comment.create.mockResolvedValue(mockComment);

            const dto: CreateCommentDto = { content: 'Great post!', postId: 'post-1' };
            const result = await service.create(dto, mockUser);

            expect(mockPrisma.post.findFirst).toHaveBeenCalledWith({
                where: { id: 'post-1', deletedAt: null },
            });
            expect(mockPrisma.comment.create).toHaveBeenCalledWith({
                data: {
                    ...dto,
                    userId: 'user-1',
                    createdBy: 'John Doe',
                    updatedBy: 'John Doe',
                },
                include: expect.any(Object),
            });
            expect(result).toEqual(mockComment);
        });

        it('should throw NotFoundException if post not found', async () => {
            mockPrisma.post.findFirst.mockResolvedValue(null);
            await expect(service.create({ content: 'test', postId: 'invalid' }, mockUser)).rejects.toThrow(NotFoundException);
        });

        it('should throw NotFoundException if parent comment not found', async () => {
            mockPrisma.post.findFirst.mockResolvedValue({ id: 'post-1' });
            mockPrisma.comment.findFirst.mockResolvedValue(null);
            await expect(service.create({ content: 'test', postId: 'post-1', parentId: 'invalid' }, mockUser)).rejects.toThrow(NotFoundException);
        });
    });

    describe('findAll', () => {
        it('should return paginated comments', async () => {
            mockPrisma.comment.findMany.mockResolvedValue([mockComment]);
            mockPrisma.comment.count.mockResolvedValue(1);

            const result = await service.findAll({ page: 1, limit: 10, postId: 'post-1' });

            expect(mockPrisma.comment.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { deletedAt: null, parentId: null, postId: 'post-1' },
                    skip: 0,
                    take: 10,
                })
            );
            expect(result.data).toEqual([mockComment]);
            expect(result.meta.total).toBe(1);
        });
    });

    describe('findOne', () => {
        it('should return a comment by id', async () => {
            mockPrisma.comment.findFirst.mockResolvedValue(mockComment);

            const result = await service.findOne('comment-1');

            expect(mockPrisma.comment.findFirst).toHaveBeenCalledWith(
                expect.objectContaining({ where: { id: 'comment-1', deletedAt: null } })
            );
            expect(result).toEqual(mockComment);
        });

        it('should throw NotFoundException if comment not found', async () => {
            mockPrisma.comment.findFirst.mockResolvedValue(null);
            await expect(service.findOne('invalid')).rejects.toThrow(NotFoundException);
        });
    });

    describe('update', () => {
        it('should update a comment', async () => {
            mockPrisma.comment.findFirst.mockResolvedValue(mockComment);
            mockPrisma.comment.update.mockResolvedValue({ ...mockComment, content: 'Updated' });

            const dto: UpdateCommentDto = { content: 'Updated' };
            const result = await service.update('comment-1', dto, mockUser);

            expect(mockPrisma.comment.update).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { id: 'comment-1' },
                    data: { content: 'Updated', updatedBy: 'John Doe' },
                })
            );
            expect(result.content).toBe('Updated');
        });
    });

    describe('approve', () => {
        it('should toggle comment approval status', async () => {
            mockPrisma.comment.findFirst.mockResolvedValue(mockComment);
            mockPrisma.comment.update.mockResolvedValue({ ...mockComment, isApproved: true });

            const result = await service.approve('comment-1', mockUser);

            expect(mockPrisma.comment.update).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { id: 'comment-1' },
                    data: { isApproved: true, updatedBy: 'John Doe' },
                })
            );
            expect(result.isApproved).toBe(true);
        });
    });

    describe('remove', () => {
        it('should soft delete a comment', async () => {
            mockPrisma.comment.findFirst.mockResolvedValue(mockComment);
            mockPrisma.comment.update.mockResolvedValue({ ...mockComment, deletedAt: new Date() });

            await service.remove('comment-1');

            expect(mockPrisma.comment.update).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { id: 'comment-1' },
                    data: { deletedAt: expect.any(Date) },
                })
            );
        });
    });
});
