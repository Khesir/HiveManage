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

describe('Product sku / re_order_level', () => {
  const productName = `Test SKU Product ${Date.now()}`;
  const actorEmail = `sku-test-admin-${Date.now()}@example.com`;
  const employeeEmail = `sku-test-employee-${Date.now()}@example.com`;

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
      .values({ firstname: 'Sku', lastname: 'Tester', email: employeeEmail })
      .returning({ employee_id: employee.employee_id });
    employeeId = emp.employee_id;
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

  it('persists sku and re_order_level through create', async () => {
    const response = await request(app)
      .post('/api/v1/ims/product')
      .set('Authorization', `Bearer ${authToken}`)
      .field('name', productName)
      .field('sku', 'SKU-12345')
      .field('re_order_level', '5')
      .field('is_serialize', 'false')
      .field('status', 'Available')
      .field('selling_price', '100')
      .field('user', String(employeeId));

    expect(response.status).toBe(201);

    const [created] = await db
      .select()
      .from(product)
      .where(eq(product.name, productName));
    expect(created).toBeDefined();
    productId = created.product_id;

    expect(created.sku).toBe('SKU-12345');
    expect(created.re_order_level).toBe(5);
  });

  it('persists sku and re_order_level through update', async () => {
    const response = await request(app)
      .put(`/api/v1/ims/product/${productId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .field('name', productName)
      .field('sku', 'SKU-67890')
      .field('re_order_level', '9')
      .field('is_serialize', 'false')
      .field('status', 'Available')
      .field('selling_price', '100')
      .field(
        'product_details',
        JSON.stringify({
          description: 'updated description',
          color: 'black',
          size: 'M',
        }),
      )
      .field('user', String(employeeId));

    expect(response.status).toBe(200);

    const [updated] = await db
      .select()
      .from(product)
      .where(eq(product.product_id, productId));

    expect(updated.sku).toBe('SKU-67890');
    expect(updated.re_order_level).toBe(9);
  });
});
