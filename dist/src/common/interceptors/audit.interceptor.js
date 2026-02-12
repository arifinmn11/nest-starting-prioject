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
exports.AuditInterceptor = exports.Audit = exports.AUDIT_KEY = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const core_1 = require("@nestjs/core");
exports.AUDIT_KEY = 'audit';
const Audit = () => Reflect.metadata(exports.AUDIT_KEY, true);
exports.Audit = Audit;
let AuditInterceptor = class AuditInterceptor {
    reflector;
    constructor(reflector) {
        this.reflector = reflector;
    }
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (user && (request.method === 'POST' || request.method === 'PUT' || request.method === 'PATCH')) {
            const fullName = [user.firstName, user.lastName]
                .filter(Boolean)
                .join(' ')
                .trim() || user.email;
            if (request.method === 'POST' && request.body) {
                request.body.createdBy = fullName;
            }
            if ((request.method === 'PUT' || request.method === 'PATCH') && request.body) {
                request.body.updatedBy = fullName;
            }
        }
        return next.handle().pipe((0, operators_1.tap)(() => {
        }));
    }
};
exports.AuditInterceptor = AuditInterceptor;
exports.AuditInterceptor = AuditInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector])
], AuditInterceptor);
//# sourceMappingURL=audit.interceptor.js.map