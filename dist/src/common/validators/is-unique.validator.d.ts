import { ValidationOptions, ValidatorConstraintInterface, ValidationArguments } from 'class-validator';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
export interface IsUniqueOptions {
    tableName: string;
    column: string;
    excludeField?: string;
}
export declare class IsUniqueConstraint implements ValidatorConstraintInterface {
    private prisma;
    constructor(prisma: PrismaService);
    validate(value: any, args: ValidationArguments): Promise<boolean>;
    defaultMessage(args: ValidationArguments): string;
}
export declare function IsUnique(options: IsUniqueOptions, validationOptions?: ValidationOptions): (object: object, propertyName: string) => void;
