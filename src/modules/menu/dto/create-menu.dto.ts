import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const CreateMenuSchema = z.object({
  name: z.string().min(1, 'Menu name is required').max(100),
  resource: z.string().min(1, 'Resource is required').max(100),
  route: z.string().min(1, 'Route is required').max(200),
  icon: z.string().max(50).optional().default('circle'),
  order: z.coerce.number().int().min(0).optional().default(0),
  isActive: z.boolean().optional().default(true),
  parentId: z.string().uuid('Invalid parent ID format').nullable().optional(),
});

export class CreateMenuDto extends createZodDto(CreateMenuSchema) { }
