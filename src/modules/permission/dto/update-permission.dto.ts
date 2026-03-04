import { createZodDto } from 'nestjs-zod';
import { CreatePermissionDto } from './create-permission.dto';

export class UpdatePermissionDto extends createZodDto(CreatePermissionDto.schema.partial()) { }
