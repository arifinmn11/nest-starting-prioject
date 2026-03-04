import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const UpdateCommentSchema = z.object({
  content: z.string().max(2000).optional(),
});

export class UpdateCommentDto extends createZodDto(UpdateCommentSchema) { }
