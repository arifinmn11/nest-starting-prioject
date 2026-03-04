import { createZodDto } from 'nestjs-zod';
import { CreateRoleDto } from './create-role.dto';

export class UpdateRoleDto extends createZodDto(CreateRoleDto.schema.partial()) { }
