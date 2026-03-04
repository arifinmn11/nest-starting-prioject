import { createZodDto } from 'nestjs-zod';
import { CreateMenuDto } from './create-menu.dto';

export class UpdateMenuDto extends createZodDto(CreateMenuDto.schema.partial()) { }
