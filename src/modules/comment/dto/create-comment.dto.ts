import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const CreateCommentSchema = z.object({
  postId: z.string().uuid('Invalid post ID format'),
  content: z.string().min(1, 'Content is required').max(2000),
  parentId: z.string().uuid('Invalid parent ID format').optional(),
});

export class CreateCommentDto extends createZodDto(CreateCommentSchema) { }
