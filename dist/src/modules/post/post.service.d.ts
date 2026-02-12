import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { QueryPostDto } from './dto/query-post.dto';
export declare class PostService {
    private prisma;
    constructor(prisma: PrismaService);
    create(dto: CreatePostDto, user: any): Promise<{
        author: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: string | null;
        updatedBy: string | null;
        title: string;
        content: string;
        published: boolean;
        authorId: string;
    }>;
    findAll(query: QueryPostDto): Promise<import("../../common/utils/pagination.util").PaginatedResult<{
        author: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: string | null;
        updatedBy: string | null;
        title: string;
        content: string;
        published: boolean;
        authorId: string;
    }>>;
    findOne(id: string): Promise<{
        author: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: string | null;
        updatedBy: string | null;
        title: string;
        content: string;
        published: boolean;
        authorId: string;
    }>;
    update(id: string, dto: UpdatePostDto, user: any): Promise<{
        author: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: string | null;
        updatedBy: string | null;
        title: string;
        content: string;
        published: boolean;
        authorId: string;
    }>;
    remove(id: string, user: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: string | null;
        updatedBy: string | null;
        title: string;
        content: string;
        published: boolean;
        authorId: string;
    }>;
    togglePublish(id: string, user: any): Promise<{
        author: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: string | null;
        updatedBy: string | null;
        title: string;
        content: string;
        published: boolean;
        authorId: string;
    }>;
}
