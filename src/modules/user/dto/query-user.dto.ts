import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const BaseQuerySchema = z.object({
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

const QueryUserSchema = BaseQuerySchema.extend({
  search: z.string().optional(),
  isActive: z.union([z.boolean(), z.string().transform(val => val === 'true')]).optional(),
});

export class QueryUserDto extends createZodDto(QueryUserSchema) { }
