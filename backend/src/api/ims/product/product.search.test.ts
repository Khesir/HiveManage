import 'dotenv/config';
import request from 'supertest';
import { eq } from 'drizzle-orm';

import app from '@/src/app';
import { signAuthToken } from '@/lib/jwt';
import { db, pool } from '@/drizzle/pool';
import { product, productLocationStock } from '@/drizzle/schema/ims';
import { productDetails } from '@/drizzle/schema/ims/schema/product/productDetails.schema';
import { employee, employeeRoles, roles, users } from '@/drizzle/schema/ems';
import { ProductLog } from '@/drizzle/schema/records';
import { employeeLog } from '@/drizzle/schema/records/schema/employeeLog';

describe('Product list search by SKU or name', () => {
  const productName = `Test Search Widget ${Date.now()}`;
  const productSku = `SKU-SEARCH-${Date.now()}`;
  const actorEmail = `search-test-admin-${Date.now()}@example.com`;
  const employeeEmail = `search-test-employee-${Date.now()}@example.com`;

  let actorUserId: number;
  let authToken: string;
  let employeeId: number;
  let productId: number;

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
      .post('/api/v1/ims/product')
      .set('Authorization', `Bearer ${authToken}`)
      .field('name', productName)
      .field('sku', productSku)
      .field('is_serialize', 'false')
      .field('status', 'Available')
      .field('selling_price', '100')
      .field('user', String(employeeId));
    expect(createResponse.status).toBe(201);

    const [created] = await db
      .select()
      .from(product)
      .where(eq(product.name, productName));
    productId = created.product_id;
  });

  afterAll(async () => {
    if (productId) {
      await db.delete(ProductLog).where(eq(ProductLog.product_id, productId));
      await db
        .delete(productLocationStock)
        .where(eq(productLocationStock.product_id, productId));
      await db
        .delete(productDetails)
        .where(eq(productDetails.product_id, productId));
      await db.delete(product).where(eq(product.product_id, productId));
    }
    await db.delete(employeeLog).where(eq(employeeLog.employee_id, employeeId));
    await db.delete(employee).where(eq(employee.employee_id, employeeId));
    await db
      .delete(employeeRoles)
      .where(eq(employeeRoles.user_id, actorUserId));
    await db.delete(users).where(eq(users.user_id, actorUserId));
    await pool.end();
  });

  it('finds the product by exact sku via product_name param', async () => {
    const response = await request(app)
      .get('/api/v1/ims/product')
      .query({ product_name: productSku })
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    const ids = response.body.data.map((p: { product_id: number }) => p.product_id);
    expect(ids).toContain(productId);
  });

  it('finds the product by partial sku via product_name param', async () => {
    const response = await request(app)
      .get('/api/v1/ims/product')
      .query({ product_name: productSku.slice(0, 8) })
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    const ids = response.body.data.map((p: { product_id: number }) => p.product_id);
    expect(ids).toContain(productId);
  });

  it('still finds the product by name via product_name param', async () => {
    const response = await request(app)
      .get('/api/v1/ims/product')
      .query({ product_name: productName })
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    const ids = response.body.data.map((p: { product_id: number }) => p.product_id);
    expect(ids).toContain(productId);
  });
});
