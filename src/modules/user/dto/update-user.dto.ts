import { createZodDto } from 'nestjs-zod';
import { CreateUserDto } from './create-user.dto';

// CreateUserDto.schema exposes the Zod schema from the base class mapped partially while omitting 'password'
export class UpdateUserDto extends createZodDto(CreateUserDto.schema.omit({ password: true }).partial()) { }
