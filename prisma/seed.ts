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

    // Category permissions
    prisma.permission.upsert({
      where: { name: 'categories:create' },
      update: {},
      create: {
        name: 'categories:create',
        resource: 'categories',
        action: 'create',
        description: 'Create categories',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'categories:read' },
      update: {},
      create: {
        name: 'categories:read',
        resource: 'categories',
        action: 'read',
        description: 'Read categories',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'categories:update' },
      update: {},
      create: {
        name: 'categories:update',
        resource: 'categories',
        action: 'update',
        description: 'Update categories',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'categories:delete' },
      update: {},
      create: {
        name: 'categories:delete',
        resource: 'categories',
        action: 'delete',
        description: 'Delete categories',
      },
    }),

    // Tag permissions
    prisma.permission.upsert({
      where: { name: 'tags:create' },
      update: {},
      create: {
        name: 'tags:create',
        resource: 'tags',
        action: 'create',
        description: 'Create tags',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'tags:read' },
      update: {},
      create: {
        name: 'tags:read',
        resource: 'tags',
        action: 'read',
        description: 'Read tags',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'tags:update' },
      update: {},
      create: {
        name: 'tags:update',
        resource: 'tags',
        action: 'update',
        description: 'Update tags',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'tags:delete' },
      update: {},
      create: {
        name: 'tags:delete',
        resource: 'tags',
        action: 'delete',
        description: 'Delete tags',
      },
    }),

    // Comment permissions
    prisma.permission.upsert({
      where: { name: 'comments:create' },
      update: {},
      create: {
        name: 'comments:create',
        resource: 'comments',
        action: 'create',
        description: 'Create comments',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'comments:read' },
      update: {},
      create: {
        name: 'comments:read',
        resource: 'comments',
        action: 'read',
        description: 'Read comments',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'comments:update' },
      update: {},
      create: {
        name: 'comments:update',
        resource: 'comments',
        action: 'update',
        description: 'Update comments',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'comments:delete' },
      update: {},
      create: {
        name: 'comments:delete',
        resource: 'comments',
        action: 'delete',
        description: 'Delete comments',
      },
    }),

    // Menu permissions
    prisma.permission.upsert({
      where: { name: 'menus:create' },
      update: {},
      create: {
        name: 'menus:create',
        resource: 'menus',
        action: 'create',
        description: 'Create menus',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'menus:read' },
      update: {},
      create: {
        name: 'menus:read',
        resource: 'menus',
        action: 'read',
        description: 'Read menus',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'menus:update' },
      update: {},
      create: {
        name: 'menus:update',
        resource: 'menus',
        action: 'update',
        description: 'Update menus',
      },
    }),
    prisma.permission.upsert({
      where: { name: 'menus:delete' },
      update: {},
      create: {
        name: 'menus:delete',
        resource: 'menus',
        action: 'delete',
        description: 'Delete menus',
      },
    }),
  ]);

  console.log(`✅ Created ${permissions.length} permissions`);

  // Create default Menus — 3-level hierarchy
  console.log('Creating default menus...');

  // ── Level 1 roots ──────────────────────────────────────────────────────────
  const menuDashboard = await prisma.menu.upsert({
    where: { resource: 'dashboard' },
    update: {
      name: 'Dashboard',
      icon: 'home',
      route: '/dashboard',
      order: 0,
      parentId: null,
    },
    create: {
      name: 'Dashboard',
      icon: 'home',
      route: '/dashboard',
      resource: 'dashboard',
      order: 0,
      isActive: true,
    },
  });

  const menuMaster = await prisma.menu.upsert({
    where: { resource: 'master' },
    update: { name: 'Master', icon: 'layout-dashboard', route: '#', order: 10 },
    create: {
      name: 'Master',
      icon: 'layout-dashboard',
      route: '#',
      resource: 'master',
      order: 10,
      isActive: true,
    },
  });

  const menuContent = await prisma.menu.upsert({
    where: { resource: 'content' },
    update: { name: 'Content', icon: 'file-text', route: '#', order: 20 },
    create: {
      name: 'Content',
      icon: 'file-text',
      route: '#',
      resource: 'content',
      order: 20,
      isActive: true,
    },
  });

  const menuMonitoring = await prisma.menu.upsert({
    where: { resource: 'monitoring' },
    update: { name: 'Monitoring', icon: 'activity', route: '#', order: 30 },
    create: {
      name: 'Monitoring',
      icon: 'activity',
      route: '#',
      resource: 'monitoring',
      order: 30,
      isActive: true,
    },
  });

  // ── Level 2 (children of Master) ───────────────────────────────────────────
  const menuSetting = await prisma.menu.upsert({
    where: { resource: 'setting' },
    update: {
      name: 'Setting',
      icon: 'settings',
      route: '#',
      order: 10,
      parentId: menuMaster.id,
    },
    create: {
      name: 'Setting',
      icon: 'settings',
      route: '#',
      resource: 'setting',
      order: 10,
      isActive: true,
      parentId: menuMaster.id,
    },
  });

  // ── Level 2 (children of Content) ─────────────────────────────────────────
  await prisma.menu.upsert({
    where: { resource: 'posts' },
    update: {
      name: 'Posts',
      icon: 'newspaper',
      route: '/posts',
      order: 10,
      parentId: menuContent.id,
    },
    create: {
      name: 'Posts',
      icon: 'newspaper',
      route: '/posts',
      resource: 'posts',
      order: 10,
      isActive: true,
      parentId: menuContent.id,
    },
  });

  // ── Level 2 (children of Monitoring) ──────────────────────────────────────
  await prisma.menu.upsert({
    where: { resource: 'activity-logs' },
    update: {
      name: 'Activity Logs',
      icon: 'clock',
      route: '/activity-logs',
      order: 10,
      parentId: menuMonitoring.id,
    },
    create: {
      name: 'Activity Logs',
      icon: 'clock',
      route: '/activity-logs',
      resource: 'activity-logs',
      order: 10,
      isActive: true,
      parentId: menuMonitoring.id,
    },
  });

  // ── Additional Level 2 (children of Content) ──────────────────────────────
  await prisma.menu.upsert({
    where: { resource: 'categories' },
    update: {
      name: 'Categories',
      icon: 'folder',
      route: '/categories',
      order: 20,
      parentId: menuContent.id,
    },
    create: {
      name: 'Categories',
      icon: 'folder',
      route: '/categories',
      resource: 'categories',
      order: 20,
      isActive: true,
      parentId: menuContent.id,
    },
  });

  await prisma.menu.upsert({
    where: { resource: 'tags' },
    update: {
      name: 'Tags',
      icon: 'tag',
      route: '/tags',
      order: 30,
      parentId: menuContent.id,
    },
    create: {
      name: 'Tags',
      icon: 'tag',
      route: '/tags',
      resource: 'tags',
      order: 30,
      isActive: true,
      parentId: menuContent.id,
    },
  });

  await prisma.menu.upsert({
    where: { resource: 'comments' },
    update: {
      name: 'Comments',
      icon: 'message-circle',
      route: '/comments',
      order: 40,
      parentId: menuContent.id,
    },
    create: {
      name: 'Comments',
      icon: 'message-circle',
      route: '/comments',
      resource: 'comments',
      order: 40,
      isActive: true,
      parentId: menuContent.id,
    },
  });

  // ── Level 3 (children of Setting) ─────────────────────────────────────────
  await prisma.menu.upsert({
    where: { resource: 'users' },
    update: {
      name: 'Users',
      icon: 'users',
      route: '/users',
      order: 10,
      parentId: menuSetting.id,
    },
    create: {
      name: 'Users',
      icon: 'users',
      route: '/users',
      resource: 'users',
      order: 10,
      isActive: true,
      parentId: menuSetting.id,
    },
  });

  await prisma.menu.upsert({
    where: { resource: 'roles' },
    update: {
      name: 'Roles',
      icon: 'shield',
      route: '/roles',
      order: 20,
      parentId: menuSetting.id,
    },
    create: {
      name: 'Roles',
      icon: 'shield',
      route: '/roles',
      resource: 'roles',
      order: 20,
      isActive: true,
      parentId: menuSetting.id,
    },
  });

  await prisma.menu.upsert({
    where: { resource: 'permissions' },
    update: {
      name: 'Permissions',
      icon: 'lock',
      route: '/permissions',
      order: 30,
      parentId: menuSetting.id,
    },
    create: {
      name: 'Permissions',
      icon: 'lock',
      route: '/permissions',
      resource: 'permissions',
      order: 30,
      isActive: true,
      parentId: menuSetting.id,
    },
  });

  await prisma.menu.upsert({
    where: { resource: 'menus' },
    update: {
      name: 'Menus',
      icon: 'menu',
      route: '/menus',
      order: 40,
      parentId: menuSetting.id,
    },
    create: {
      name: 'Menus',
      icon: 'menu',
      route: '/menus',
      resource: 'menus',
      order: 40,
      isActive: true,
      parentId: menuSetting.id,
    },
  });

  console.log('✅ Created 3-level default menus');
  console.log('   Dashboard');
  console.log('   Master > Setting > Users, Roles, Permissions, Menus');
  console.log('   Content > Posts');
  console.log('   Monitoring > Activity Logs');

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

  console.log(
    `✅ Assigned ${allPermissions.length} permissions to SUPER_ADMIN`,
  );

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
