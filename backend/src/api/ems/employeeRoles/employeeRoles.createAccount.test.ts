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

describe('employeeRoles createEmployeeAccount', () => {
  const testEmail = `role-link-test-${Date.now()}@example.com`;
  const adminActorEmail = `role-link-admin-${Date.now()}@example.com`;
  let roleId: number;
  let departmentId: number;
  let designationId: number;
  let positionId: number;
  let adminActorUserId: number;
  let adminAuthToken: string;

  beforeAll(async () => {
    const [existingRole] = await db.select().from(roles).limit(1);
    roleId = existingRole.role_id;

    const [dept] = await db
      .insert(department)
      .values({ name: 'Test Department', status: 'Active' })
      .returning({ department_id: department.department_id });
    departmentId = dept.department_id;

    const [desig] = await db
      .insert(designation)
      .values({ title: 'Test Designation', status: 'Active' })
      .returning({ designation_id: designation.designation_id });
    designationId = desig.designation_id;

    const [pos] = await db
      .insert(position)
      .values({ name: 'Test Position' })
      .returning({ position_id: position.position_id });
    positionId = pos.position_id;

    // The employeeRoles route is Admin-only (RBAC), so the acting caller
    // needs a user linked to the Admin role, not just any signed token.
    const [adminRole] = await db
      .select()
      .from(roles)
      .where(eq(roles.name, 'Admin'));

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
  });

  afterAll(async () => {
    const [emp] = await db
      .select()
      .from(employee)
      .where(eq(employee.email, testEmail));
    if (emp) {
      await db
        .delete(employeeRoles)
        .where(eq(employeeRoles.employee_id, emp.employee_id));
      await db
        .delete(employmentInformation)
        .where(eq(employmentInformation.employee_id, emp.employee_id));
      await db
        .delete(personalInformation)
        .where(eq(personalInformation.employee_id, emp.employee_id));
      const [acct] = await db
        .select()
        .from(users)
        .where(eq(users.email, testEmail));
      await db
        .delete(employee)
        .where(eq(employee.employee_id, emp.employee_id));
      if (acct) {
        await db.delete(users).where(eq(users.user_id, acct.user_id));
      }
    }
    await db
      .delete(designation)
      .where(eq(designation.designation_id, designationId));
    await db
      .delete(department)
      .where(eq(department.department_id, departmentId));
    await db.delete(position).where(eq(position.position_id, positionId));
    await db
      .delete(employeeRoles)
      .where(eq(employeeRoles.user_id, adminActorUserId));
    await db.delete(users).where(eq(users.user_id, adminActorUserId));
    await pool.end();
  });

  it('links the created employee account to one of the seeded roles', async () => {
    const authToken = adminAuthToken;

    const response = await request(app)
      .post('/api/v1/ems/employeeRoles/')
      .set('Authorization', `Bearer ${authToken}`)
      .query({ email: testEmail })
      .field('employee_position_id', String(positionId))
      .field('employee_firstname', 'Role')
      .field('employee_lastname', 'Link')
      .field('employee_email', testEmail)
      .field('personal_information_birthday', '1990-01-01')
      .field('personal_information_sex', 'Male')
      .field('personal_information_phone', '0912345678')
      .field('personal_information_address_line', '123 Test Street')
      .field('personal_information_postal_code', '12345')
      .field('employment_information_department_id', String(departmentId))
      .field('employment_information_designation_id', String(designationId))
      .field('employment_information_employee_type', 'Regular')
      .field('employment_information_employee_status', 'Active')
      .field('employee_role_role_id', String(roleId));

    expect(response.status).toBe(201);

    const [emp] = await db
      .select()
      .from(employee)
      .where(eq(employee.email, testEmail));
    expect(emp).toBeDefined();

    const [link] = await db
      .select()
      .from(employeeRoles)
      .where(eq(employeeRoles.employee_id, emp.employee_id));
    expect(link).toBeDefined();
    expect(link.role_id).toBe(roleId);

    const [linkedRole] = await db
      .select()
      .from(roles)
      .where(eq(roles.role_id, link.role_id as number));
    expect(['Admin', 'Sales', 'Tech']).toContain(linkedRole.name);
  });
});
