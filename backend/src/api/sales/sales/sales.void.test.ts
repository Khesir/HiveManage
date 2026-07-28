import 'dotenv/config';
import request from 'supertest';
import { eq } from 'drizzle-orm';

import app from '@/src/app';
import { signAuthToken } from '@/lib/jwt';
import { db, pool } from '@/drizzle/pool';
import { employeeRoles, roles, users } from '@/drizzle/schema/ems';
import { sales } from '@/drizzle/schema/sales';

describe('Void sale', () => {
  const actorEmail = `sales-void-admin-${Date.now()}@example.com`;

  let actorUserId: number;
  let authToken: string;
  let salesId: number;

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

    const [createdSale] = await db
      .insert(sales)
      .values({ status: 'Completed', total_price: 100, product_sold: 1 })
      .returning({ sales_id: sales.sales_id });
    salesId = createdSale.sales_id;
  });

  afterAll(async () => {
    if (salesId) {
      await db.delete(sales).where(eq(sales.sales_id, salesId));
    }
    await db
      .delete(employeeRoles)
      .where(eq(employeeRoles.user_id, actorUserId));
    await db.delete(users).where(eq(users.user_id, actorUserId));
    await pool.end();
  });

  it('soft-deletes (voids) a sale and excludes it from active queries', async () => {
    const listBefore = await request(app)
      .get('/api/v1/sms/sales')
      .set('Authorization', `Bearer ${authToken}`);
    expect(listBefore.status).toBe(200);
    const idsBefore = listBefore.body.data.map(
      (sale: { sales_id: number }) => sale.sales_id,
    );
    expect(idsBefore).toContain(salesId);

    const response = await request(app)
      .delete(`/api/v1/sms/sales/${salesId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);

    const [voided] = await db
      .select()
      .from(sales)
      .where(eq(sales.sales_id, salesId));
    expect(voided.deleted_at).not.toBeNull();

    const listAfter = await request(app)
      .get('/api/v1/sms/sales')
      .set('Authorization', `Bearer ${authToken}`);
    expect(listAfter.status).toBe(200);
    const idsAfter = listAfter.body.data.map(
      (sale: { sales_id: number }) => sale.sales_id,
    );
    expect(idsAfter).not.toContain(salesId);
  });
});
