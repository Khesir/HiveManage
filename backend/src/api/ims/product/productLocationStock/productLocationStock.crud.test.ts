import 'dotenv/config';
import request from 'supertest';
import { eq, inArray } from 'drizzle-orm';

import app from '@/src/app';
import { signAuthToken } from '@/lib/jwt';
import { db, pool } from '@/drizzle/pool';
import { location, product, productLocationStock } from '@/drizzle/schema/ims';
import { productDetails } from '@/drizzle/schema/ims/schema/product/productDetails.schema';
import { employee, employeeRoles, roles, users } from '@/drizzle/schema/ems';
import { ProductLog } from '@/drizzle/schema/records';
import { employeeLog } from '@/drizzle/schema/records/schema/employeeLog';

describe('Product Location Stock', () => {
  const productName = `Test Stock Product ${Date.now()}`;
  const locationAName = `Test Stock Location A ${Date.now()}`;
  const locationBName = `Test Stock Location B ${Date.now()}`;
  const actorEmail = `stock-test-admin-${Date.now()}@example.com`;
  const employeeEmail = `stock-test-employee-${Date.now()}@example.com`;

  let actorUserId: number;
  let authToken: string;
  let employeeId: number;
  let locationAId: number;
  let locationBId: number;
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
      .values({ firstname: 'Stock', lastname: 'Tester', email: employeeEmail })
      .returning({ employee_id: employee.employee_id });
    employeeId = emp.employee_id;

    const [locA, locB] = await db
      .insert(location)
      .values([{ name: locationAName }, { name: locationBName }])
      .returning({ location_id: location.location_id });
    locationAId = locA.location_id;
    locationBId = locB.location_id;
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
    await db
      .delete(location)
      .where(inArray(location.location_id, [locationAId, locationBId]));
    await db.delete(employeeLog).where(eq(employeeLog.employee_id, employeeId));
    await db.delete(employee).where(eq(employee.employee_id, employeeId));
    await db
      .delete(employeeRoles)
      .where(eq(employeeRoles.user_id, actorUserId));
    await db.delete(users).where(eq(users.user_id, actorUserId));
    await pool.end();
  });

  it('initializes a zeroed stock row per active Location when a product is created', async () => {
    const response = await request(app)
      .post('/api/v1/ims/product')
      .set('Authorization', `Bearer ${authToken}`)
      .field('name', productName)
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

    const stockRows = await db
      .select()
      .from(productLocationStock)
      .where(eq(productLocationStock.product_id, productId));

    const stockByLocation = new Map(
      stockRows.map((row) => [row.location_id, row]),
    );
    expect(stockByLocation.get(locationAId)?.total_quantity).toBe(0);
    expect(stockByLocation.get(locationBId)?.total_quantity).toBe(0);
  });

  it('writing stock for one Location does not affect another Location', async () => {
    const response = await request(app)
      .put(
        `/api/v1/ims/product/${productId}/productLocationStock/${locationAId}`,
      )
      .set('Authorization', `Bearer ${authToken}`)
      .send({ total_quantity: 50, sale_quantity: 20 });

    expect(response.status).toBe(200);

    const stockRows = await db
      .select()
      .from(productLocationStock)
      .where(eq(productLocationStock.product_id, productId));
    const stockByLocation = new Map(
      stockRows.map((row) => [row.location_id, row]),
    );

    expect(stockByLocation.get(locationAId)?.total_quantity).toBe(50);
    expect(stockByLocation.get(locationAId)?.sale_quantity).toBe(20);
    expect(stockByLocation.get(locationBId)?.total_quantity).toBe(0);
    expect(stockByLocation.get(locationBId)?.sale_quantity).toBe(0);
  });

  it('scopes the product list to the requested Location only', async () => {
    const locationAResponse = await request(app)
      .get(`/api/v1/ims/product?no_pagination=true&location_id=${locationAId}`)
      .set('Authorization', `Bearer ${authToken}`);
    const locationBResponse = await request(app)
      .get(`/api/v1/ims/product?no_pagination=true&location_id=${locationBId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(locationAResponse.status).toBe(200);
    expect(locationBResponse.status).toBe(200);

    const productAtLocationA = locationAResponse.body.data.find(
      (p: { product_id: number }) => p.product_id === productId,
    );
    const productAtLocationB = locationBResponse.body.data.find(
      (p: { product_id: number }) => p.product_id === productId,
    );

    expect(productAtLocationA.location_stock.total_quantity).toBe(50);
    expect(productAtLocationB.location_stock.total_quantity).toBe(0);
  });
});
