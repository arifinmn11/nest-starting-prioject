import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const BaseQuerySchema = z.object({
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

const QueryTagSchema = BaseQuerySchema.extend({
  search: z.string().optional(),
});

export class QueryTagDto extends createZodDto(QueryTagSchema) { }
