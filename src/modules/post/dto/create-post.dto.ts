import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const CreatePostSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  slug: z.string().max(300).optional(),
  content: z.string().min(1, 'Content is required'),
  excerpt: z.string().max(500).optional(),
  coverImage: z.string().url('Invalid image URL').max(1000).optional(),
  published: z.boolean().optional().default(false),
  publishedAt: z.string().datetime().optional(),

  // SEO
  metaTitle: z.string().max(255).optional(),
  metaDescription: z.string().max(500).optional(),
  metaKeywords: z.string().max(500).optional(),

  // Relations
  categoryIds: z.array(z.string().uuid()).optional(),
  tagIds: z.array(z.string().uuid()).optional(),
});

export class CreatePostDto extends createZodDto(CreatePostSchema) { }
