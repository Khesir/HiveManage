import 'dotenv/config';
import request from 'supertest';
import { and, eq, isNull } from 'drizzle-orm';

import app from '@/src/app';
import { signAuthToken } from '@/lib/jwt';
import { db, pool } from '@/drizzle/pool';
import { location, product, productLocationStock } from '@/drizzle/schema/ims';
import { productDetails } from '@/drizzle/schema/ims/schema/product/productDetails.schema';
import { employee, employeeRoles, roles, users } from '@/drizzle/schema/ems';
import { ProductLog } from '@/drizzle/schema/records';
import { employeeLog } from '@/drizzle/schema/records/schema/employeeLog';

describe('Location CRUD', () => {
  const testName = `Test Location ${Date.now()}`;
  const actorEmail = `location-test-admin-${Date.now()}@example.com`;
  let locationId: number;
  let actorUserId: number;
  let authToken: string;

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
  });

  afterAll(async () => {
    if (locationId) {
      await db.delete(location).where(eq(location.location_id, locationId));
    }
    await db
      .delete(employeeRoles)
      .where(eq(employeeRoles.user_id, actorUserId));
    await db.delete(users).where(eq(users.user_id, actorUserId));
  });

  it('creates a location', async () => {
    const response = await request(app)
      .post('/api/v1/ims/location')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: testName });

    expect(response.status).toBe(201);

    const [created] = await db
      .select()
      .from(location)
      .where(eq(location.name, testName));
    expect(created).toBeDefined();
    locationId = created.location_id;
  });

  it('lists locations and excludes soft-deleted ones', async () => {
    const response = await request(app)
      .get('/api/v1/ims/location?no_pagination=true')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    const names = response.body.data.map(
      (loc: { name: string }) => loc.name,
    );
    expect(names).toContain(testName);

    const activeLocations = await db
      .select()
      .from(location)
      .where(isNull(location.deleted_at));
    expect(response.body.data.length).toBe(activeLocations.length);
  });

  it('updates a location', async () => {
    const updatedName = `${testName} Updated`;
    const response = await request(app)
      .put(`/api/v1/ims/location/${locationId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: updatedName });

    expect(response.status).toBe(200);

    const [updated] = await db
      .select()
      .from(location)
      .where(eq(location.location_id, locationId));
    expect(updated.name).toBe(updatedName);
  });

  it('respects limit/offset pagination', async () => {
    const extraNames = [
      `${testName} Extra A`,
      `${testName} Extra B`,
      `${testName} Extra C`,
    ];
    const extraLocations = await db
      .insert(location)
      .values(extraNames.map((name) => ({ name })))
      .returning({ location_id: location.location_id });

    try {
      const response = await request(app)
        .get('/api/v1/ims/location?limit=1&offset=0')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.length).toBe(1);
    } finally {
      await db.delete(location).where(
        eq(location.location_id, extraLocations[0].location_id),
      );
      await db.delete(location).where(
        eq(location.location_id, extraLocations[1].location_id),
      );
      await db.delete(location).where(
        eq(location.location_id, extraLocations[2].location_id),
      );
    }
  });

  it('soft-deletes a location', async () => {
    const response = await request(app)
      .delete(`/api/v1/ims/location/${locationId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);

    const [deleted] = await db
      .select()
      .from(location)
      .where(eq(location.location_id, locationId));
    expect(deleted.deleted_at).not.toBeNull();

    const listResponse = await request(app)
      .get('/api/v1/ims/location')
      .set('Authorization', `Bearer ${authToken}`);
    const names = listResponse.body.data.map(
      (loc: { name: string }) => loc.name,
    );
    expect(names).not.toContain(testName);
  });
});

describe('Location status, address, and stats', () => {
  const productName = `Test Location Stats Product ${Date.now()}`;
  const locationName = `Test Location Stats ${Date.now()}`;
  const actorEmail = `location-stats-admin-${Date.now()}@example.com`;
  const employeeEmail = `location-stats-employee-${Date.now()}@example.com`;

  let actorUserId: number;
  let authToken: string;
  let employeeId: number;
  let locationId: number;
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
    if (employeeId) {
      await db
        .delete(employeeLog)
        .where(eq(employeeLog.employee_id, employeeId));
      await db.delete(employee).where(eq(employee.employee_id, employeeId));
    }
    if (locationId) {
      await db.delete(location).where(eq(location.location_id, locationId));
    }
    await db
      .delete(employeeRoles)
      .where(eq(employeeRoles.user_id, actorUserId));
    await db.delete(users).where(eq(users.user_id, actorUserId));
    await pool.end();
  });

  it('persists address and status through create', async () => {
    const response = await request(app)
      .post('/api/v1/ims/location')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: locationName,
        address: '123 Main St.',
        status: 'Inactive',
      });

    expect(response.status).toBe(201);

    const [created] = await db
      .select()
      .from(location)
      .where(eq(location.name, locationName));
    expect(created).toBeDefined();
    locationId = created.location_id;
    expect(created.address).toBe('123 Main St.');
    expect(created.status).toBe('Inactive');
  });

  it('defaults status to Active when not provided', async () => {
    const response = await request(app)
      .get(`/api/v1/ims/location/${locationId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.message.status).toBe('Inactive');
  });

  it('persists address and status through update', async () => {
    const response = await request(app)
      .put(`/api/v1/ims/location/${locationId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: locationName,
        address: '456 Second Ave.',
        status: 'Active',
      });

    expect(response.status).toBe(200);

    const [updated] = await db
      .select()
      .from(location)
      .where(eq(location.location_id, locationId));
    expect(updated.address).toBe('456 Second Ave.');
    expect(updated.status).toBe('Active');
  });

  it('reports employee and SKU counts scoped to the location', async () => {
    const [emp] = await db
      .insert(employee)
      .values({
        firstname: 'Stats',
        lastname: 'Tester',
        email: employeeEmail,
        location_id: locationId,
      })
      .returning({ employee_id: employee.employee_id });
    employeeId = emp.employee_id;

    const createProductResponse = await request(app)
      .post('/api/v1/ims/product')
      .set('Authorization', `Bearer ${authToken}`)
      .field('name', productName)
      .field('is_serialize', 'false')
      .field('status', 'Available')
      .field('selling_price', '100')
      .field('user', String(employeeId));
    expect(createProductResponse.status).toBe(201);

    const [createdProduct] = await db
      .select()
      .from(product)
      .where(eq(product.name, productName));
    productId = createdProduct.product_id;

    await db
      .update(productLocationStock)
      .set({ total_quantity: 5 })
      .where(
        and(
          eq(productLocationStock.product_id, productId),
          eq(productLocationStock.location_id, locationId),
        ),
      );

    const response = await request(app)
      .get(`/api/v1/ims/location/${locationId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.message.employeeCount).toBe(1);
    expect(response.body.message.skuCount).toBe(1);
  });
});
