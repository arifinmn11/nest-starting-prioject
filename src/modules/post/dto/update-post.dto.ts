import { createZodDto } from 'nestjs-zod';
import { CreatePostDto } from './create-post.dto';

export class UpdatePostDto extends createZodDto(CreatePostDto.schema.partial()) { }
