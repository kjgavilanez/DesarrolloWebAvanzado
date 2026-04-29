import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const permissions = [
  'users.view',
  'users.create',       
  'users.edit',
  'users.delete',       
  'users.roles.assign',
  'products.view',
  'products.create',
  'products.edit',
  'products.delete',
  'inventory.view',
  'inventory.edit',     
  'orders.view',
  'orders.create',
  'orders.edit',
  'orders.cancel',
  'orders.refund',      
  'customers.view',
  'customers.edit',
  'customers.delete',   
  'payments.view',
  'payments.refund',    
  'whatsapp.view',
  'whatsapp.send',
  'reports.view',
  'audit.view',         
  'settings.manage',    
];

const rolePermissions: Record<string, string[]> = {
  admin: permissions,
  support: [
    'users.view',
    'products.view',
    'inventory.view',
    'orders.view',
    'orders.edit',
    'orders.cancel',
    'customers.view',
    'customers.edit',
    'payments.view',
    'whatsapp.view',
    'whatsapp.send',
    'reports.view',
  ],
  customer: [
    'users.view',
    'users.edit',
    'orders.view',
    'orders.cancel',
    'customers.view',
    'customers.edit',
    'payments.view',
    'products.view',
    'orders.create',
  ],
};

async function main() {
  const createdPermissions = await Promise.all(
    permissions.map((name) =>
      prisma.permission.upsert({
        where: { name },
        update: {},
        create: { name },
      }),
    ),
  );

  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: { description: 'Administrador del sistema' },
    create: { name: 'admin', description: 'Administrador del sistema' },
  });

  const supportRole = await prisma.role.upsert({
    where: { name: 'support' },
    update: { description: 'Soporte del sistema' },
    create: { name: 'support', description: 'Soporte del sistema' },
  });

  const customerRole = await prisma.role.upsert({
    where: { name: 'customer' },
    update: { description: 'Cliente estándar' },
    create: { name: 'customer', description: 'Cliente estándar' },
  });

  for (const role of [adminRole, supportRole, customerRole]) {
    const perms = rolePermissions[role.name];
    if (!perms) continue;

    for (const permissionName of perms) {
      const permission = createdPermissions.find((item) => item.name === permissionName);
      if (!permission) {
        continue;
      }

      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId: permission.id,
        },
      });
    }
  }

  const adminPassword = await bcrypt.hash('Admin1234!', 10);
  const supportPassword = await bcrypt.hash('Support1234!', 10);

  await prisma.user.upsert({
    where: { email: 'admin@tienda.com' },
    update: {
      name: 'Administrador',
      password: adminPassword,
      roleId: adminRole.id,
    },
    create: {
      name: 'Administrador',
      email: 'admin@tienda.com',
      password: adminPassword,
      roleId: adminRole.id,
    },
  });

  await prisma.user.upsert({
    where: { email: 'support@tienda.com' },
    update: {
      name: 'Support',
      password: supportPassword,
      roleId: supportRole.id,
    },
    create: {
      name: 'Support',
      email: 'support@tienda.com',
      password: supportPassword,
      roleId: supportRole.id,
    },
  });

  console.log('Seed ejecutado correctamente');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });