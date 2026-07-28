import 'dotenv/config';
import request from 'supertest';
import { eq } from 'drizzle-orm';

import app from '@/src/app';
import { signAuthToken } from '@/lib/jwt';
import { hashPassword } from '@/lib/password';
import { db, pool } from '@/drizzle/pool';
import { employee, employeeRoles, roles, users } from '@/drizzle/schema/ems';

describe('Force password reset', () => {
  const targetEmail = `force-reset-target-${Date.now()}@example.com`;
  const adminActorEmail = `force-reset-admin-${Date.now()}@example.com`;
  const targetPassword = 'CorrectHorseBattery1';

  let adminRoleId: number;
  let adminActorUserId: number;
  let adminAuthToken: string;

  let targetUserId: number;
  let targetEmployeeRoleId: number;

  beforeAll(async () => {
    const [adminRole] = await db
      .select()
      .from(roles)
      .where(eq(roles.name, 'Admin'));
    adminRoleId = adminRole.role_id;

    const [adminUser] = await db
      .insert(users)
      .values({ email: adminActorEmail, password_hash: 'not-a-real-hash' })
      .returning({ user_id: users.user_id });
    adminActorUserId = adminUser.user_id;

    await db.insert(employeeRoles).values({
      role_id: adminRoleId,
      user_id: adminActorUserId,
      status: 'Offline',
    });

    adminAuthToken = signAuthToken({
      user_id: adminActorUserId,
      email: adminActorEmail,
    });

    const password_hash = await hashPassword(targetPassword);
    const [targetUser] = await db
      .insert(users)
      .values({ email: targetEmail, password_hash })
      .returning({ user_id: users.user_id });
    targetUserId = targetUser.user_id;

    const [targetLink] = await db
      .insert(employeeRoles)
      .values({
        role_id: adminRoleId,
        user_id: targetUserId,
        status: 'Offline',
      })
      .returning({ employee_roles_id: employeeRoles.employee_roles_id });
    targetEmployeeRoleId = targetLink.employee_roles_id;
  });

  afterAll(async () => {
    await db
      .delete(employeeRoles)
      .where(eq(employeeRoles.employee_roles_id, targetEmployeeRoleId));
    await db.delete(users).where(eq(users.user_id, targetUserId));

    await db
      .delete(employeeRoles)
      .where(eq(employeeRoles.user_id, adminActorUserId));
    await db.delete(users).where(eq(users.user_id, adminActorUserId));

    await pool.end();
  });

  it('persists the must_reset_password flag via updateEmployeeAccount', async () => {
    const response = await request(app)
      .put(`/api/v1/ems/employeeRoles/${targetEmployeeRoleId}`)
      .set('Authorization', `Bearer ${adminAuthToken}`)
      .send({
        employee_email: targetEmail,
        employee_role_role_id: adminRoleId,
        force_password_reset: true,
      });

    expect(response.status).toBe(200);

    const [updatedUser] = await db
      .select()
      .from(users)
      .where(eq(users.user_id, targetUserId));
    expect(updatedUser.must_reset_password).toBe(true);
  });

  it('blocks login and reports the reset requirement when the flag is set', async () => {
    const response = await request(app).post('/auth/sign-in').send({
      email: targetEmail,
      password: targetPassword,
    });

    expect(response.status).toBe(403);
    expect(response.body.must_reset_password).toBe(true);
  });

  it('allows login again once the flag is cleared', async () => {
    await request(app)
      .put(`/api/v1/ems/employeeRoles/${targetEmployeeRoleId}`)
      .set('Authorization', `Bearer ${adminAuthToken}`)
      .send({
        employee_email: targetEmail,
        employee_role_role_id: adminRoleId,
        force_password_reset: false,
      });

    const response = await request(app).post('/auth/sign-in').send({
      email: targetEmail,
      password: targetPassword,
    });

    expect(response.status).toBe(200);
    expect(response.body.data.session.access_token).toBeDefined();
  });
});
