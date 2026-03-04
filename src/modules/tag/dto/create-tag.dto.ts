import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const CreateTagSchema = z.object({
  name: z.string().min(1, 'Tag name is required').max(80),
  slug: z.string().max(80).optional(),
});

export class CreateTagDto extends createZodDto(CreateTagSchema) { }
