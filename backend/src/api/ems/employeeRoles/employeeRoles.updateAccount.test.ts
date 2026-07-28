import 'dotenv/config';
import request from 'supertest';
import { eq } from 'drizzle-orm';

import app from '@/src/app';
import { signAuthToken } from '@/lib/jwt';
import { db, pool } from '@/drizzle/pool';
import {
  department,
  designation,
  employee,
  employeeRoles,
  employmentInformation,
  personalInformation,
  position,
  roles,
  users,
} from '@/drizzle/schema/ems';

describe('employeeRoles updateEmployeeAccount', () => {
  const originalEmail = `update-test-${Date.now()}@example.com`;
  const updatedEmail = `update-test-updated-${Date.now()}@example.com`;
  const adminActorEmail = `update-test-admin-${Date.now()}@example.com`;

  let departmentId: number;
  let designationId: number;
  let positionId: number;
  let initialRoleId: number;
  let targetRoleId: number;
  let adminActorUserId: number;
  let adminAuthToken: string;

  let targetEmployeeId: number;
  let targetUserId: number;
  let targetEmployeeRoleId: number;

  beforeAll(async () => {
    const [dept] = await db
      .insert(department)
      .values({ name: 'Update Test Department', status: 'Active' })
      .returning({ department_id: department.department_id });
    departmentId = dept.department_id;

    const [desig] = await db
      .insert(designation)
      .values({ title: 'Update Test Designation', status: 'Active' })
      .returning({ designation_id: designation.designation_id });
    designationId = desig.designation_id;

    const [pos] = await db
      .insert(position)
      .values({ name: 'Update Test Position' })
      .returning({ position_id: position.position_id });
    positionId = pos.position_id;

    const [adminRole] = await db
      .select()
      .from(roles)
      .where(eq(roles.name, 'Admin'));
    const [salesRole] = await db
      .select()
      .from(roles)
      .where(eq(roles.name, 'Sales'));
    initialRoleId = adminRole.role_id;
    targetRoleId = salesRole.role_id;

    // Acting Admin caller
    const [adminUser] = await db
      .insert(users)
      .values({ email: adminActorEmail, password_hash: 'not-a-real-hash' })
      .returning({ user_id: users.user_id });
    adminActorUserId = adminUser.user_id;

    await db.insert(employeeRoles).values({
      role_id: adminRole.role_id,
      user_id: adminActorUserId,
      status: 'Offline',
    });

    adminAuthToken = signAuthToken({
      user_id: adminActorUserId,
      email: adminActorEmail,
    });

    // Target employee/user/employeeRoles being edited
    const [emp] = await db
      .insert(employee)
      .values({
        firstname: 'Update',
        lastname: 'Target',
        email: originalEmail,
        position_id: positionId,
      })
      .returning({ employee_id: employee.employee_id });
    targetEmployeeId = emp.employee_id;

    await db.insert(employmentInformation).values({
      employee_id: targetEmployeeId,
      department_id: departmentId,
      designation_id: designationId,
      employee_status: 'Active',
      employee_type: 'Regular',
    });

    await db.insert(personalInformation).values({
      employee_id: targetEmployeeId,
      birthday: '1990-01-01',
      phone: '0912345678',
      sex: 'Male',
      address_line: '123 Test Street',
      postal_code: '12345',
    });

    const [targetUser] = await db
      .insert(users)
      .values({ email: originalEmail, password_hash: 'not-a-real-hash' })
      .returning({ user_id: users.user_id });
    targetUserId = targetUser.user_id;

    const [targetLink] = await db
      .insert(employeeRoles)
      .values({
        employee_id: targetEmployeeId,
        role_id: initialRoleId,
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
    await db
      .delete(employmentInformation)
      .where(eq(employmentInformation.employee_id, targetEmployeeId));
    await db
      .delete(personalInformation)
      .where(eq(personalInformation.employee_id, targetEmployeeId));
    await db.delete(employee).where(eq(employee.employee_id, targetEmployeeId));
    await db.delete(users).where(eq(users.user_id, targetUserId));

    await db
      .delete(employeeRoles)
      .where(eq(employeeRoles.user_id, adminActorUserId));
    await db.delete(users).where(eq(users.user_id, adminActorUserId));

    await db
      .delete(designation)
      .where(eq(designation.designation_id, designationId));
    await db
      .delete(department)
      .where(eq(department.department_id, departmentId));
    await db.delete(position).where(eq(position.position_id, positionId));

    await pool.end();
  });

  it('persists email and role changes to the database (re-fetched afterward)', async () => {
    const response = await request(app)
      .put(`/api/v1/ems/employeeRoles/${targetEmployeeRoleId}`)
      .set('Authorization', `Bearer ${adminAuthToken}`)
      .send({
        employee_email: updatedEmail,
        employee_role_role_id: targetRoleId,
      });

    expect(response.status).toBe(200);

    // Re-fetch directly from the database, not just trust the 200 response.
    const [updatedEmployee] = await db
      .select()
      .from(employee)
      .where(eq(employee.employee_id, targetEmployeeId));
    expect(updatedEmployee.email).toBe(updatedEmail);

    const [updatedUser] = await db
      .select()
      .from(users)
      .where(eq(users.user_id, targetUserId));
    expect(updatedUser.email).toBe(updatedEmail);

    const [updatedLink] = await db
      .select()
      .from(employeeRoles)
      .where(eq(employeeRoles.employee_roles_id, targetEmployeeRoleId));
    expect(updatedLink.role_id).toBe(targetRoleId);
  });

  it('rejects the update when the requester is not an Admin', async () => {
    const [techRole] = await db
      .select()
      .from(roles)
      .where(eq(roles.name, 'Tech'));

    const techActorEmail = `update-test-tech-${Date.now()}@example.com`;
    const [techUser] = await db
      .insert(users)
      .values({ email: techActorEmail, password_hash: 'not-a-real-hash' })
      .returning({ user_id: users.user_id });

    await db.insert(employeeRoles).values({
      role_id: techRole.role_id,
      user_id: techUser.user_id,
      status: 'Offline',
    });

    const techAuthToken = signAuthToken({
      user_id: techUser.user_id,
      email: techActorEmail,
    });

    const response = await request(app)
      .put(`/api/v1/ems/employeeRoles/${targetEmployeeRoleId}`)
      .set('Authorization', `Bearer ${techAuthToken}`)
      .send({
        employee_email: updatedEmail,
        employee_role_role_id: targetRoleId,
      });

    expect(response.status).toBe(403);

    await db
      .delete(employeeRoles)
      .where(eq(employeeRoles.user_id, techUser.user_id));
    await db.delete(users).where(eq(users.user_id, techUser.user_id));
  });
});
