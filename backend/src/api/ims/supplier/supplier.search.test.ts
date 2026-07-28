import 'dotenv/config';
import request from 'supertest';
import { eq } from 'drizzle-orm';

import app from '@/src/app';
import { signAuthToken } from '@/lib/jwt';
import { db, pool } from '@/drizzle/pool';
import { supplier } from '@/drizzle/schema/ims';
import { employee, employeeRoles, roles, users } from '@/drizzle/schema/ems';
import { employeeLog } from '@/drizzle/schema/records/schema/employeeLog';

describe('Supplier list search by name', () => {
  const supplierName = `Test Search Supplier ${Date.now()}`;
  const otherSupplierName = `Unrelated Supplier ${Date.now()}`;
  const actorEmail = `search-test-admin-${Date.now()}@example.com`;
  const employeeEmail = `search-test-employee-${Date.now()}@example.com`;

  let actorUserId: number;
  let authToken: string;
  let employeeId: number;
  let supplierId: number;
  let otherSupplierId: number;

  beforeAll(async () => {
    const [adminRole] = await db
      .select()
      .from(roles)
      .where(eq(roles.name, 'Admin'));

    const [actorUser] = await db
      .insert(users)
      .values({ email: actorEmail, password_hash: 'not-a-real-hash' })
      .returning({ user_id: users.user_id });
    actorUserId = actorUser.user_id;

    await db.insert(employeeRoles).values({
      role_id: adminRole.role_id,
      user_id: actorUserId,
      status: 'Offline',
    });

    authToken = signAuthToken({ user_id: actorUserId, email: actorEmail });

    const [emp] = await db
      .insert(employee)
      .values({ firstname: 'Search', lastname: 'Tester', email: employeeEmail })
      .returning({ employee_id: employee.employee_id });
    employeeId = emp.employee_id;

    const createResponse = await request(app)
      .post('/api/v1/ims/supplier')
      .set('Authorization', `Bearer ${authToken}`)
      .field('name', supplierName)
      .field('contact_number', '09171234567')
      .field('remarks', 'search test supplier')
      .field('relationship', 'vendor')
      .field('status', 'Available')
      .field('user', String(employeeId));
    expect(createResponse.status).toBe(201);

    const otherCreateResponse = await request(app)
      .post('/api/v1/ims/supplier')
      .set('Authorization', `Bearer ${authToken}`)
      .field('name', otherSupplierName)
      .field('contact_number', '09171234568')
      .field('remarks', 'search test unrelated supplier')
      .field('relationship', 'vendor')
      .field('status', 'Available')
      .field('user', String(employeeId));
    expect(otherCreateResponse.status).toBe(201);

    const [created] = await db
      .select()
      .from(supplier)
      .where(eq(supplier.name, supplierName));
    supplierId = created.supplier_id;

    const [otherCreated] = await db
      .select()
      .from(supplier)
      .where(eq(supplier.name, otherSupplierName));
    otherSupplierId = otherCreated.supplier_id;
  });

  afterAll(async () => {
    if (supplierId) {
      await db.delete(supplier).where(eq(supplier.supplier_id, supplierId));
    }
    if (otherSupplierId) {
      await db
        .delete(supplier)
        .where(eq(supplier.supplier_id, otherSupplierId));
    }
    await db.delete(employeeLog).where(eq(employeeLog.employee_id, employeeId));
    await db.delete(employee).where(eq(employee.employee_id, employeeId));
    await db
      .delete(employeeRoles)
      .where(eq(employeeRoles.user_id, actorUserId));
    await db.delete(users).where(eq(users.user_id, actorUserId));
    await pool.end();
  });

  it('finds only the matching supplier via supplier_name param', async () => {
    const response = await request(app)
      .get('/api/v1/ims/supplier')
      .query({ supplier_name: supplierName })
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    const ids = response.body.data.map(
      (s: { supplier_id: number }) => s.supplier_id,
    );
    expect(ids).toContain(supplierId);
    expect(ids).not.toContain(otherSupplierId);
  });

  it('finds the supplier by partial name via supplier_name param', async () => {
    const response = await request(app)
      .get('/api/v1/ims/supplier')
      .query({ supplier_name: supplierName.slice(0, 10) })
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    const ids = response.body.data.map(
      (s: { supplier_id: number }) => s.supplier_id,
    );
    expect(ids).toContain(supplierId);
  });
});
