import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const CreatePermissionSchema = z.object({
  name: z.string().min(1, 'Permission name is required').max(100),
  resource: z.string().min(1, 'Resource is required').max(50),
  action: z.string().min(1, 'Action is required').max(50),
  description: z.string().max(255).optional(),
});

export class CreatePermissionDto extends createZodDto(CreatePermissionSchema) { }
