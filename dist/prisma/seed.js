"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcrypt"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Starting database seeding...');
    console.log('Creating permissions...');
    const permissions = await Promise.all([
        prisma.permission.upsert({
            where: { name: 'users:create' },
            update: {},
            create: {
                name: 'users:create',
                resource: 'users',
                action: 'create',
                description: 'Create users',
            },
        }),
        prisma.permission.upsert({
            where: { name: 'users:read' },
            update: {},
            create: {
                name: 'users:read',
                resource: 'users',
                action: 'read',
                description: 'Read users',
            },
        }),
        prisma.permission.upsert({
            where: { name: 'users:update' },
            update: {},
            create: {
                name: 'users:update',
                resource: 'users',
                action: 'update',
                description: 'Update users',
            },
        }),
        prisma.permission.upsert({
            where: { name: 'users:delete' },
            update: {},
            create: {
                name: 'users:delete',
                resource: 'users',
                action: 'delete',
                description: 'Delete users',
            },
        }),
        prisma.permission.upsert({
            where: { name: 'roles:create' },
            update: {},
            create: {
                name: 'roles:create',
                resource: 'roles',
                action: 'create',
                description: 'Create roles',
            },
        }),
        prisma.permission.upsert({
            where: { name: 'roles:read' },
            update: {},
            create: {
                name: 'roles:read',
                resource: 'roles',
                action: 'read',
                description: 'Read roles',
            },
        }),
        prisma.permission.upsert({
            where: { name: 'roles:update' },
            update: {},
            create: {
                name: 'roles:update',
                resource: 'roles',
                action: 'update',
                description: 'Update roles',
            },
        }),
        prisma.permission.upsert({
            where: { name: 'roles:delete' },
            update: {},
            create: {
                name: 'roles:delete',
                resource: 'roles',
                action: 'delete',
                description: 'Delete roles',
            },
        }),
        prisma.permission.upsert({
            where: { name: 'permissions:create' },
            update: {},
            create: {
                name: 'permissions:create',
                resource: 'permissions',
                action: 'create',
                description: 'Create permissions',
            },
        }),
        prisma.permission.upsert({
            where: { name: 'permissions:read' },
            update: {},
            create: {
                name: 'permissions:read',
                resource: 'permissions',
                action: 'read',
                description: 'Read permissions',
            },
        }),
        prisma.permission.upsert({
            where: { name: 'permissions:update' },
            update: {},
            create: {
                name: 'permissions:update',
                resource: 'permissions',
                action: 'update',
                description: 'Update permissions',
            },
        }),
        prisma.permission.upsert({
            where: { name: 'permissions:delete' },
            update: {},
            create: {
                name: 'permissions:delete',
                resource: 'permissions',
                action: 'delete',
                description: 'Delete permissions',
            },
        }),
        prisma.permission.upsert({
            where: { name: 'posts:create' },
            update: {},
            create: {
                name: 'posts:create',
                resource: 'posts',
                action: 'create',
                description: 'Create posts',
            },
        }),
        prisma.permission.upsert({
            where: { name: 'posts:read' },
            update: {},
            create: {
                name: 'posts:read',
                resource: 'posts',
                action: 'read',
                description: 'Read posts',
            },
        }),
        prisma.permission.upsert({
            where: { name: 'posts:update' },
            update: {},
            create: {
                name: 'posts:update',
                resource: 'posts',
                action: 'update',
                description: 'Update posts',
            },
        }),
        prisma.permission.upsert({
            where: { name: 'posts:delete' },
            update: {},
            create: {
                name: 'posts:delete',
                resource: 'posts',
                action: 'delete',
                description: 'Delete posts',
            },
        }),
        prisma.permission.upsert({
            where: { name: 'activity-logs:read' },
            update: {},
            create: {
                name: 'activity-logs:read',
                resource: 'activity-logs',
                action: 'read',
                description: 'Read activity logs',
            },
        }),
    ]);
    console.log(`✅ Created ${permissions.length} permissions`);
    console.log('Creating roles...');
    const superAdminRole = await prisma.role.upsert({
        where: { name: 'SUPER_ADMIN' },
        update: {},
        create: {
            name: 'SUPER_ADMIN',
            description: 'Super Administrator with all permissions',
            level: 1000,
        },
    });
    const adminRole = await prisma.role.upsert({
        where: { name: 'ADMIN' },
        update: {},
        create: {
            name: 'ADMIN',
            description: 'Administrator',
            level: 800,
            parentRoleId: superAdminRole.id,
        },
    });
    const editorRole = await prisma.role.upsert({
        where: { name: 'EDITOR' },
        update: {},
        create: {
            name: 'EDITOR',
            description: 'Content Editor',
            level: 500,
            parentRoleId: adminRole.id,
        },
    });
    const userRole = await prisma.role.upsert({
        where: { name: 'USER' },
        update: {},
        create: {
            name: 'USER',
            description: 'Regular User',
            level: 100,
            parentRoleId: editorRole.id,
        },
    });
    console.log('✅ Created roles with hierarchy');
    console.log('Assigning permissions to roles...');
    const allPermissions = await prisma.permission.findMany({
        where: { deletedAt: null },
    });
    for (const permission of allPermissions) {
        await prisma.rolePermission.upsert({
            where: {
                roleId_permissionId: {
                    roleId: superAdminRole.id,
                    permissionId: permission.id,
                },
            },
            update: {},
            create: {
                roleId: superAdminRole.id,
                permissionId: permission.id,
            },
        });
    }
    console.log(`✅ Assigned ${allPermissions.length} permissions to SUPER_ADMIN`);
    const postPermissions = permissions.filter((p) => p.resource === 'posts');
    for (const permission of postPermissions) {
        await prisma.rolePermission.upsert({
            where: {
                roleId_permissionId: {
                    roleId: editorRole.id,
                    permissionId: permission.id,
                },
            },
            update: {},
            create: {
                roleId: editorRole.id,
                permissionId: permission.id,
            },
        });
    }
    const readPermissions = permissions.filter((p) => p.action === 'read');
    for (const permission of readPermissions) {
        await prisma.rolePermission.upsert({
            where: {
                roleId_permissionId: {
                    roleId: userRole.id,
                    permissionId: permission.id,
                },
            },
            update: {},
            create: {
                roleId: userRole.id,
                permissionId: permission.id,
            },
        });
    }
    console.log('✅ Assigned permissions to roles');
    console.log('Creating super admin user...');
    const hashedPassword = await bcrypt.hash('Admin123!', 10);
    const superAdmin = await prisma.user.upsert({
        where: { email: 'admin@example.com' },
        update: {},
        create: {
            email: 'admin@example.com',
            password: hashedPassword,
            firstName: 'Super',
            lastName: 'Admin',
            isActive: true,
        },
    });
    await prisma.userRole.upsert({
        where: {
            userId_roleId: {
                userId: superAdmin.id,
                roleId: superAdminRole.id,
            },
        },
        update: {},
        create: {
            userId: superAdmin.id,
            roleId: superAdminRole.id,
        },
    });
    console.log('✅ Created super admin user');
    console.log('   Email: admin@example.com');
    console.log('   Password: Admin123!');
    console.log('\n🎉 Seeding completed successfully!');
}
main()
    .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map