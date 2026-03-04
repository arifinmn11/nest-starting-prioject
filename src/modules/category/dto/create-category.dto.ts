import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const CreateCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(100),
  slug: z.string().max(120).optional(),
  description: z.string().max(500).optional(),
});

export class CreateCategoryDto extends createZodDto(CreateCategorySchema) { }
