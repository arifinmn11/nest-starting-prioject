import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const BaseQuerySchema = z.object({
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

const QueryCommentSchema = BaseQuerySchema.extend({
  postId: z.string().uuid('Invalid post ID format').optional(),
  isApproved: z.union([z.boolean(), z.string().transform(val => val === 'true')]).optional(),
});

export class QueryCommentDto extends createZodDto(QueryCommentSchema) { }
