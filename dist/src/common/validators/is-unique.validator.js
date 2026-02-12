"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IsUniqueConstraint = void 0;
exports.IsUnique = IsUnique;
const class_validator_1 = require("class-validator");
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/prisma/prisma.service");
let IsUniqueConstraint = class IsUniqueConstraint {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async validate(value, args) {
        if (!value)
            return true;
        const options = args.constraints[0];
        const { tableName, column, excludeField } = options;
        const where = {
            [column]: value,
            deletedAt: null,
        };
        if (excludeField && args.object[excludeField]) {
            where.NOT = {
                [excludeField]: args.object[excludeField],
            };
        }
        const record = await this.prisma[tableName].findFirst({ where });
        return !record;
    }
    defaultMessage(args) {
        const options = args.constraints[0];
        const { column } = options;
        return `${column} "${args.value}" already exists`;
    }
};
exports.IsUniqueConstraint = IsUniqueConstraint;
exports.IsUniqueConstraint = IsUniqueConstraint = __decorate([
    (0, common_1.Injectable)(),
    (0, class_validator_1.ValidatorConstraint)({ name: 'IsUnique', async: true }),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], IsUniqueConstraint);
function IsUnique(options, validationOptions) {
    return function (object, propertyName) {
        (0, class_validator_1.registerDecorator)({
            target: object.constructor,
            propertyName: propertyName,
            options: validationOptions,
            constraints: [options],
            validator: IsUniqueConstraint,
        });
    };
}
//# sourceMappingURL=is-unique.validator.js.map