import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

export interface IsUniqueOptions {
  tableName: string;
  column: string;
  excludeField?: string; // For update operations, field name to exclude (e.g., 'id')
}

@Injectable()
@ValidatorConstraint({ name: 'IsUnique', async: true })
export class IsUniqueConstraint implements ValidatorConstraintInterface {
  constructor(private prisma: PrismaService) {}

  async validate(value: any, args: ValidationArguments): Promise<boolean> {
    if (!value) return true; // Let @IsNotEmpty handle empty values

    const options = args.constraints[0] as IsUniqueOptions;
    const { tableName, column, excludeField } = options;

    // Build where condition
    const where: any = {
      [column]: value,
      deletedAt: null, // Only check non-deleted records
    };

    // For update operations, exclude current record
    if (excludeField && args.object[excludeField]) {
      where.NOT = {
        [excludeField]: args.object[excludeField],
      };
    }

    // @ts-ignore - Dynamic table access
    const record = await this.prisma[tableName].findFirst({ where });

    return !record; // Return true if no record found (value is unique)
  }

  defaultMessage(args: ValidationArguments): string {
    const options = args.constraints[0] as IsUniqueOptions;
    const { column } = options;
    return `${column} "${args.value}" already exists`;
  }
}

/**
 * Decorator to validate uniqueness in database
 * @param options - Configuration for unique validation
 * @param validationOptions - Standard class-validator options
 *
 * @example
 * // In DTO:
 * @IsUnique({ tableName: 'post', column: 'title' })
 * title: string;
 *
 * @example
 * // For update DTO (exclude current record):
 * @IsUnique({ tableName: 'post', column: 'title', excludeField: 'id' })
 * title: string;
 */
export function IsUnique(
  options: IsUniqueOptions,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [options],
      validator: IsUniqueConstraint,
    });
  };
}
