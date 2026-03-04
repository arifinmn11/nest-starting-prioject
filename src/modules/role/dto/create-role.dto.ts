import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const CreateRoleSchema = z.object({
  name: z.string().min(1, 'Role name is required').max(50),
  description: z.string().max(255).optional(),
  level: z.coerce.number().int().min(0).max(1000).optional().default(0),
  parentRoleId: z.string().uuid('Invalid parent role ID format').optional(),
});

export class CreateRoleDto extends createZodDto(CreateRoleSchema) { }
