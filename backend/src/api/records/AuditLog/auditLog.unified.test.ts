import 'dotenv/config';
import request from 'supertest';
import { eq, inArray } from 'drizzle-orm';

import app from '@/src/app';
import { signAuthToken } from '@/lib/jwt';
import { db, pool } from '@/drizzle/pool';
import { employee, employeeRoles, roles, users } from '@/drizzle/schema/ems';
import { employeeLog } from '@/drizzle/schema/records/schema/employeeLog';
import { serviceLog } from '@/drizzle/schema/records/schema/serviceLog';
import { ProductLog } from '@/drizzle/schema/records';
import { OrderLog } from '@/drizzle/schema/ims/schema/order/orderLog.schema';

// Fixture timestamps are placed far in the future so this fixture is
// guaranteed to be the newest data in every log table, regardless of
// whatever "now"-dated rows other tests/services create concurrently.
const FUTURE_BASE = new Date('2136-01-01T00:00:00.000Z').getTime();
const MINUTE = 60 * 1000;
const atMinute = (n: number) => new Date(FUTURE_BASE + n * MINUTE);

describe('Unified audit log feed', () => {
  const actorEmail = `auditlog-test-admin-${Date.now()}@example.com`;
  let actorUserId: number;
  let authToken: string;
  let actorEmployeeId: number;

  const employeeLogIds: number[] = [];
  const productLogIds: number[] = [];
  const serviceLogIds: number[] = [];
  const orderLogIds: number[] = [];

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

    const [actorEmployee] = await db
      .insert(employee)
      .values({
        firstname: 'Audit',
        lastname: 'Actor',
        email: actorEmail,
      })
      .returning({ employee_id: employee.employee_id });
    actorEmployeeId = actorEmployee.employee_id;

    await db.insert(employeeRoles).values({
      role_id: adminRole.role_id,
      user_id: actorUserId,
      employee_id: actorEmployeeId,
      status: 'Offline',
    });

    authToken = signAuthToken({ user_id: actorUserId, email: actorEmail });

    // Chronological (ascending) creation order across mixed entity types:
    // Product -> Employee -> Order -> Service -> Employee -> Product
    const [productLog0] = await db
      .insert(ProductLog)
      .values({
        action: 'AUDIT-TEST product-0',
        performed_by: actorEmployeeId,
        created_at: atMinute(0),
      })
      .returning({ product_log_id: ProductLog.product_log_id });
    productLogIds.push(productLog0.product_log_id);

    const [employeeLog1] = await db
      .insert(employeeLog)
      .values({
        action: 'AUDIT-TEST employee-1',
        performed_by: actorEmployeeId,
        created_at: atMinute(1),
      })
      .returning({ employee_logs_id: employeeLog.employee_logs_id });
    employeeLogIds.push(employeeLog1.employee_logs_id);

    const [orderLog2] = await db
      .insert(OrderLog)
      .values({
        action_type: 'Ordered',
        total_quantity: 1,
        performed_by: actorEmployeeId,
        created_at: atMinute(2),
      })
      .returning({ order_log_id: OrderLog.order_log_id });
    orderLogIds.push(orderLog2.order_log_id);

    const [serviceLog3] = await db
      .insert(serviceLog)
      .values({
        action: 'AUDIT-TEST service-3',
        performed_by: actorEmployeeId,
        created_at: atMinute(3),
      })
      .returning({ service_log_id: serviceLog.service_log_id });
    serviceLogIds.push(serviceLog3.service_log_id);

    const [employeeLog4] = await db
      .insert(employeeLog)
      .values({
        action: 'AUDIT-TEST employee-4',
        performed_by: actorEmployeeId,
        created_at: atMinute(4),
      })
      .returning({ employee_logs_id: employeeLog.employee_logs_id });
    employeeLogIds.push(employeeLog4.employee_logs_id);

    const [productLog5] = await db
      .insert(ProductLog)
      .values({
        action: 'AUDIT-TEST product-5',
        performed_by: actorEmployeeId,
        created_at: atMinute(5),
      })
      .returning({ product_log_id: ProductLog.product_log_id });
    productLogIds.push(productLog5.product_log_id);
  });

  afterAll(async () => {
    if (employeeLogIds.length > 0) {
      await db
        .delete(employeeLog)
        .where(inArray(employeeLog.employee_logs_id, employeeLogIds));
    }
    if (productLogIds.length > 0) {
      await db
        .delete(ProductLog)
        .where(inArray(ProductLog.product_log_id, productLogIds));
    }
    if (serviceLogIds.length > 0) {
      await db
        .delete(serviceLog)
        .where(inArray(serviceLog.service_log_id, serviceLogIds));
    }
    if (orderLogIds.length > 0) {
      await db
        .delete(OrderLog)
        .where(inArray(OrderLog.order_log_id, orderLogIds));
    }
    await db
      .delete(employeeRoles)
      .where(eq(employeeRoles.user_id, actorUserId));
    await db
      .delete(employee)
      .where(eq(employee.employee_id, actorEmployeeId));
    await db.delete(users).where(eq(users.user_id, actorUserId));
    await pool.end();
  });

  // Newest-first (default sort=desc) order of our 6 fixture rows.
  const expectedDescOrder = [
    'AUDIT-TEST product-5',
    'AUDIT-TEST employee-4',
    'AUDIT-TEST service-3',
    'Ordered',
    'AUDIT-TEST employee-1',
    'AUDIT-TEST product-0',
  ];
  const expectedEntityTypes = [
    'Product',
    'Employee',
    'Service',
    'Order',
    'Employee',
    'Product',
  ];

  it('interleaves all four entity types by timestamp, newest first', async () => {
    const response = await request(app)
      .get('/api/v1/logs?limit=6&offset=0')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(6);
    expect(response.body.data.map((row: { action: string }) => row.action)).toEqual(
      expectedDescOrder,
    );
    expect(
      response.body.data.map((row: { entity_type: string }) => row.entity_type),
    ).toEqual(expectedEntityTypes);
  });

  it('paginates across the unified, mixed-type list without gaps or overlap', async () => {
    const page1 = await request(app)
      .get('/api/v1/logs?limit=2&offset=0')
      .set('Authorization', `Bearer ${authToken}`);
    const page2 = await request(app)
      .get('/api/v1/logs?limit=2&offset=2')
      .set('Authorization', `Bearer ${authToken}`);
    const page3 = await request(app)
      .get('/api/v1/logs?limit=2&offset=4')
      .set('Authorization', `Bearer ${authToken}`);

    expect(page1.status).toBe(200);
    expect(page2.status).toBe(200);
    expect(page3.status).toBe(200);

    const combinedActions = [
      ...page1.body.data,
      ...page2.body.data,
      ...page3.body.data,
    ].map((row: { action: string }) => row.action);

    expect(combinedActions).toEqual(expectedDescOrder);
  });

  it('reports a total_data count that includes all fixture rows across all four tables', async () => {
    const response = await request(app)
      .get('/api/v1/logs?limit=1&offset=0')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.body.total_data).toBeGreaterThanOrEqual(6);
  });

  it('rejects ascending sort mismatch — asc order is oldest first', async () => {
    // Our fixtures are dated far in the future so they're always the
    // *newest* rows in every table — great for the desc tests above, but it
    // means an asc (oldest-first) query has to walk past every real,
    // earlier-dated row in the shared dev DB before reaching them. Request
    // the full unified list (bounded by the real total_data count) and pick
    // out just our fixture actions, in the order they came back, instead of
    // assuming they land in the first `limit` rows.
    const totalResponse = await request(app)
      .get('/api/v1/logs?limit=1&offset=0')
      .set('Authorization', `Bearer ${authToken}`);
    const totalData = totalResponse.body.total_data;

    const response = await request(app)
      .get(`/api/v1/logs?limit=${totalData}&offset=0&sort=asc`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    const fixtureActions = response.body.data
      .map((row: { action: string }) => row.action)
      .filter((action: string) => expectedDescOrder.includes(action));
    expect(fixtureActions).toEqual([...expectedDescOrder].reverse());
  });
});
