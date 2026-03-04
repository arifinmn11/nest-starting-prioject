import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
// If BaseQueryDto also gets migrated to Zod we can extend it later, for now we redefine the query schema.
// Standard pagination query fields
const BaseQuerySchema = z.object({
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

const QueryCategorySchema = BaseQuerySchema.extend({
  search: z.string().optional(),
});

export class QueryCategoryDto extends createZodDto(QueryCategorySchema) { }
