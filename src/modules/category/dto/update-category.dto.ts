import { createZodDto } from 'nestjs-zod';
import { CreateCategoryDto } from './create-category.dto';

// CreateCategoryDto.schema exposes the Zod schema from the base class
export class UpdateCategoryDto extends createZodDto(CreateCategoryDto.schema.partial()) { }
