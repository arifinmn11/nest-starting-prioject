import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create Permissions
  console.log('Creating permissions...');
  const permissions = await Promise.all([
    // User permissions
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

    // Role permissions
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

    // Permission permissions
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

    // Post permissions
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

    // Activity Log permissions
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

  // Create default Menus
  console.log('Creating default menus...');
  const menuData = [
    { resource: 'dashboard',      name: 'Dashboard',      icon: 'home',          route: '/dashboard',      order: 0  },
    { resource: 'posts',          name: 'Posts',          icon: 'file-text',     route: '/posts',          order: 10 },
    { resource: 'users',          name: 'Users',          icon: 'users',         route: '/users',          order: 20 },
    { resource: 'roles',          name: 'Roles',          icon: 'shield',        route: '/roles',          order: 30 },
    { resource: 'permissions',    name: 'Permissions',    icon: 'lock',          route: '/permissions',    order: 40 },
    { resource: 'menus',          name: 'Menus',          icon: 'menu',          route: '/menus',          order: 50 },
    { resource: 'activity-logs',  name: 'Activity Logs',  icon: 'activity',      route: '/activity-logs',  order: 60 },
  ];

  for (const m of menuData) {
    await prisma.menu.upsert({
      where: { resource: m.resource },
      update: { name: m.name, icon: m.icon, route: m.route, order: m.order },
      create: { ...m, isActive: true },
    });
  }
  console.log(`✅ Created ${menuData.length} default menus`);


  // Create Roles with hierarchy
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

  // Assign permissions to roles
  console.log('Assigning permissions to roles...');
  
  // SUPER_ADMIN gets ALL permissions (fetch from database to ensure we get everything)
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

  // EDITOR gets post permissions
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

  // USER gets only read permissions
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

  // Create Super Admin User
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
