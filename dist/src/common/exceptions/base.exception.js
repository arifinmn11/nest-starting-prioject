"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TooManyRequestsException = exports.InternalServerException = exports.ValidationException = exports.ConflictException = exports.NotFoundException = exports.ForbiddenException = exports.UnauthorizedException = exports.BadRequestException = exports.BaseException = void 0;
const common_1 = require("@nestjs/common");
class BaseException extends common_1.HttpException {
    errorCode;
    message;
    statusCode;
    metadata;
    constructor(errorCode, message, statusCode = common_1.HttpStatus.INTERNAL_SERVER_ERROR, metadata) {
        super({
            success: false,
            errorCode,
            message,
            metadata,
        }, statusCode);
        this.errorCode = errorCode;
        this.message = message;
        this.statusCode = statusCode;
        this.metadata = metadata;
    }
}
exports.BaseException = BaseException;
class BadRequestException extends BaseException {
    constructor(message, errorCode = 'BAD_REQUEST', metadata) {
        super(errorCode, message, common_1.HttpStatus.BAD_REQUEST, metadata);
    }
}
exports.BadRequestException = BadRequestException;
class UnauthorizedException extends BaseException {
    constructor(message = 'Unauthorized', errorCode = 'UNAUTHORIZED', metadata) {
        super(errorCode, message, common_1.HttpStatus.UNAUTHORIZED, metadata);
    }
}
exports.UnauthorizedException = UnauthorizedException;
class ForbiddenException extends BaseException {
    constructor(message = 'Forbidden', errorCode = 'FORBIDDEN', metadata) {
        super(errorCode, message, common_1.HttpStatus.FORBIDDEN, metadata);
    }
}
exports.ForbiddenException = ForbiddenException;
class NotFoundException extends BaseException {
    constructor(message, errorCode = 'NOT_FOUND', metadata) {
        super(errorCode, message, common_1.HttpStatus.NOT_FOUND, metadata);
    }
}
exports.NotFoundException = NotFoundException;
class ConflictException extends BaseException {
    constructor(message, errorCode = 'CONFLICT', metadata) {
        super(errorCode, message, common_1.HttpStatus.CONFLICT, metadata);
    }
}
exports.ConflictException = ConflictException;
class ValidationException extends BaseException {
    constructor(message, errorCode = 'VALIDATION_ERROR', metadata) {
        super(errorCode, message, common_1.HttpStatus.UNPROCESSABLE_ENTITY, metadata);
    }
}
exports.ValidationException = ValidationException;
class InternalServerException extends BaseException {
    constructor(message = 'Internal server error', errorCode = 'INTERNAL_ERROR', metadata) {
        super(errorCode, message, common_1.HttpStatus.INTERNAL_SERVER_ERROR, metadata);
    }
}
exports.InternalServerException = InternalServerException;
class TooManyRequestsException extends BaseException {
    constructor(message = 'Too many requests', errorCode = 'RATE_LIMIT_EXCEEDED', metadata) {
        super(errorCode, message, common_1.HttpStatus.TOO_MANY_REQUESTS, metadata);
    }
}
exports.TooManyRequestsException = TooManyRequestsException;
//# sourceMappingURL=base.exception.js.map