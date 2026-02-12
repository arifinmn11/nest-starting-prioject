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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../infrastructure/prisma/prisma.service");
const exceptions_1 = require("../../common/exceptions");
const password_util_1 = require("../../common/utils/password.util");
const bullmq_1 = require("@nestjs/bullmq");
const bullmq_2 = require("bullmq");
let AuthService = class AuthService {
    prisma;
    jwtService;
    configService;
    activityLogQueue;
    constructor(prisma, jwtService, configService, activityLogQueue) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.configService = configService;
        this.activityLogQueue = activityLogQueue;
    }
    async register(dto) {
        const existingUser = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });
        if (existingUser) {
            throw new exceptions_1.ConflictException('User with this email already exists');
        }
        const hashedPassword = await password_util_1.PasswordUtil.hash(dto.password);
        const user = await this.prisma.user.create({
            data: {
                email: dto.email,
                password: hashedPassword,
                firstName: dto.firstName,
                lastName: dto.lastName,
            },
        });
        const userRole = await this.prisma.role.findUnique({
            where: { name: 'USER' },
        });
        if (userRole) {
            await this.prisma.userRole.create({
                data: {
                    userId: user.id,
                    roleId: userRole.id,
                },
            });
        }
        await this.activityLogQueue.add('log', {
            userId: user.id,
            action: 'register',
            entity: 'User',
            entityId: user.id,
            metadata: { email: user.email },
        });
        const tokens = await this.generateTokens(user.id, user.email);
        return {
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
            },
            ...tokens,
        };
    }
    async login(dto) {
        const user = await this.prisma.user.findFirst({
            where: {
                email: dto.email,
                deletedAt: null,
            },
        });
        if (!user) {
            throw new exceptions_1.UnauthorizedException('Invalid credentials');
        }
        if (!user.isActive) {
            throw new exceptions_1.UnauthorizedException('User account is inactive');
        }
        const isPasswordValid = await password_util_1.PasswordUtil.compare(dto.password, user.password);
        if (!isPasswordValid) {
            throw new exceptions_1.UnauthorizedException('Invalid credentials');
        }
        const tokens = await this.generateTokens(user.id, user.email);
        await this.activityLogQueue.add('log', {
            userId: user.id,
            action: 'login',
            entity: 'User',
            entityId: user.id,
            metadata: { email: user.email },
        });
        return {
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
            },
            ...tokens,
        };
    }
    async logout(userId, refreshToken) {
        await this.prisma.refreshToken.updateMany({
            where: {
                userId,
                token: refreshToken,
            },
            data: {
                isRevoked: true,
            },
        });
        await this.activityLogQueue.add('log', {
            userId,
            action: 'logout',
            entity: 'User',
            entityId: userId,
        });
        return { message: 'Logged out successfully' };
    }
    async refresh(refreshToken) {
        const storedToken = await this.prisma.refreshToken.findUnique({
            where: { token: refreshToken },
            include: { user: true },
        });
        if (!storedToken || storedToken.isRevoked) {
            throw new exceptions_1.UnauthorizedException('Invalid refresh token');
        }
        if (new Date() > storedToken.expiresAt) {
            throw new exceptions_1.UnauthorizedException('Refresh token expired');
        }
        await this.prisma.refreshToken.update({
            where: { id: storedToken.id },
            data: { isRevoked: true },
        });
        const tokens = await this.generateTokens(storedToken.user.id, storedToken.user.email);
        return tokens;
    }
    async generateTokens(userId, email) {
        const payload = { sub: userId, email };
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, {
                secret: this.configService.get('jwt.secret') || 'default-secret',
                expiresIn: this.configService.get('jwt.expiresIn') || '15m',
            }),
            this.jwtService.signAsync(payload, {
                secret: this.configService.get('jwt.refreshSecret') || 'default-refresh-secret',
                expiresIn: this.configService.get('jwt.refreshExpiresIn') || '7d',
            }),
        ]);
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        await this.prisma.refreshToken.create({
            data: {
                token: refreshToken,
                userId,
                expiresAt,
            },
        });
        return {
            accessToken,
            refreshToken,
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(3, (0, bullmq_1.InjectQueue)('activity-log')),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        config_1.ConfigService,
        bullmq_2.Queue])
], AuthService);
//# sourceMappingURL=auth.service.js.map