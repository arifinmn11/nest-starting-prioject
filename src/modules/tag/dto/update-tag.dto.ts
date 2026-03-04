import { createZodDto } from 'nestjs-zod';
import { CreateTagDto } from './create-tag.dto';

export class UpdateTagDto extends createZodDto(CreateTagDto.schema.partial()) { }
