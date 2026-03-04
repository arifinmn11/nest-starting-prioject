import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const AssignRolesSchema = z.object({
  roleIds: z.array(z.string().uuid('Invalid role ID format')),
});

export class AssignRolesDto extends createZodDto(AssignRolesSchema) { }
