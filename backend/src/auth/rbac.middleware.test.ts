import 'dotenv/config';
import request from 'supertest';
import { eq, inArray } from 'drizzle-orm';

import app from '@/src/app';
import { signAuthToken } from '@/lib/jwt';
import { db, pool } from '@/drizzle/pool';
import { employeeRoles, roles, users } from '@/drizzle/schema/ems';

const ROLE_NAMES = ['Admin', 'Sales', 'Tech'] as const;
type RoleName = (typeof ROLE_NAMES)[number];

const createdUserIds: number[] = [];
const tokensByRole = {} as Record<RoleName, string>;

async function createTokenForRole(roleName: RoleName): Promise<string> {
  const [role] = await db
    .select()
    .from(roles)
    .where(eq(roles.name, roleName));

  const email = `rbac-${roleName}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}@example.com`;

  const [user] = await db
    .insert(users)
    .values({ email, password_hash: 'not-a-real-hash' })
    .returning({ user_id: users.user_id });

  await db.insert(employeeRoles).values({
    role_id: role.role_id,
    user_id: user.user_id,
    status: 'Offline',
  });

  createdUserIds.push(user.user_id);

  return signAuthToken({ user_id: user.user_id, email });
}

describe('RBAC middleware', () => {
  beforeAll(async () => {
    for (const roleName of ROLE_NAMES) {
      tokensByRole[roleName] = await createTokenForRole(roleName);
    }
  });

  afterAll(async () => {
    if (createdUserIds.length > 0) {
      await db
        .delete(employeeRoles)
        .where(inArray(employeeRoles.user_id, createdUserIds));
      await db.delete(users).where(inArray(users.user_id, createdUserIds));
    }
    await pool.end();
  });

  function authed(method: 'get', path: string, roleName: RoleName) {
    return request(app)
      [method](path)
      .set('Authorization', `Bearer ${tokensByRole[roleName]}`);
  }

  type Group = {
    name: string;
    path: string;
    allowed: RoleName[];
  };

  const groups: Group[] = [
    // Admin-only
    { name: 'ems/employees', path: '/api/v1/ems/employees', allowed: ['Admin'] },
    { name: 'ems/roles', path: '/api/v1/ems/roles', allowed: ['Admin'] },
    {
      name: 'ems/employeeRoles',
      path: '/api/v1/ems/employeeRoles',
      allowed: ['Admin'],
    },
    { name: 'payment', path: '/api/v1/payment', allowed: ['Admin'] },
    { name: 'ims/order', path: '/api/v1/ims/order', allowed: ['Admin'] },
    {
      name: 'ims/orderlogs (audit)',
      path: '/api/v1/ims/orderlogs',
      allowed: ['Admin'],
    },
    { name: 'logs/productlogs', path: '/api/v1/logs/productlogs', allowed: ['Admin'] },
    { name: 'logs/servicelogs', path: '/api/v1/logs/servicelogs', allowed: ['Admin'] },
    { name: 'logs/employeelogs', path: '/api/v1/logs/employeelogs', allowed: ['Admin'] },

    // Admin + Sales
    {
      name: 'sms/sales (POS)',
      path: '/api/v1/sms/sales',
      allowed: ['Admin', 'Sales'],
    },
    { name: 'ims/product', path: '/api/v1/ims/product', allowed: ['Admin', 'Sales'] },
    {
      name: 'ims/supplier',
      path: '/api/v1/ims/supplier',
      allowed: ['Admin', 'Sales'],
    },

    // Admin + Tech
    {
      name: 'sms/joborder (service)',
      path: '/api/v1/sms/joborder',
      allowed: ['Admin', 'Tech'],
    },

    // All roles
    { name: 'cms/customer', path: '/api/v1/cms/customer', allowed: ['Admin', 'Sales', 'Tech'] },
  ];

  for (const group of groups) {
    describe(group.name, () => {
      for (const roleName of ROLE_NAMES) {
        const isAllowed = group.allowed.includes(roleName);

        if (isAllowed) {
          it(`allows ${roleName}`, async () => {
            const response = await authed('get', group.path, roleName);
            expect(response.status).not.toBe(403);
          });
        } else {
          it(`rejects ${roleName} with 403`, async () => {
            const response = await authed('get', group.path, roleName);
            expect(response.status).toBe(403);
          });
        }
      }
    });
  }
});
