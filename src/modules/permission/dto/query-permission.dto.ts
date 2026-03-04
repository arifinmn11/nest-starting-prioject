import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const BaseQuerySchema = z.object({
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

const QueryPermissionSchema = BaseQuerySchema.extend({
  resource: z.string().optional(),
  action: z.string().optional(),
  search: z.string().optional(),
});

export class QueryPermissionDto extends createZodDto(QueryPermissionSchema) { }
