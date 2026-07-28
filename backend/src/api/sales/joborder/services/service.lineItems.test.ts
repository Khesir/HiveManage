import 'dotenv/config';
import request from 'supertest';
import { eq, inArray } from 'drizzle-orm';

import app from '@/src/app';
import { signAuthToken } from '@/lib/jwt';
import { db, pool } from '@/drizzle/pool';
import { employee, employeeRoles, roles, users } from '@/drizzle/schema/ems';
import { employeeLog } from '@/drizzle/schema/records/schema/employeeLog';
import { customer } from '@/drizzle/schema/customer';
import { joborder } from '@/drizzle/schema/services/schema/service/joborder.schema';
import { service_Type } from '@/drizzle/schema/services/schema/service/serviceType.schema';
import { service } from '@/drizzle/schema/services/schema/service/service.schema';
import { serviceLineItem } from '@/drizzle/schema/services/schema/service/serviceLineItem.schema';
import { assignedEmployees } from '@/drizzle/schema/services';

describe('Job order itemized labor/parts lines', () => {
  const actorEmail = `joborder-lineitem-admin-${Date.now()}@example.com`;
  const employeeEmail = `joborder-lineitem-employee-${Date.now()}@example.com`;
  const customerEmail = `joborder-lineitem-customer-${Date.now()}@example.com`;
  const laborTypeName = `Test Labor ${Date.now()}`;
  const partTypeName = `Test Part ${Date.now()}`;

  let actorUserId: number;
  let authToken: string;
  let employeeId: number;
  let customerId: number;
  let joborderId: number;
  let laborTypeId: number;
  let partTypeId: number;
  let createdServiceId: number;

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
      .values({
        firstname: 'LineItem',
        lastname: 'Tester',
        email: employeeEmail,
      })
      .returning({ employee_id: employee.employee_id });
    employeeId = emp.employee_id;

    const [cust] = await db
      .insert(customer)
      .values({
        firstname: 'Line',
        lastname: 'Item',
        email: customerEmail,
        standing: 'Active',
      })
      .returning({ customer_id: customer.customer_id });
    customerId = cust.customer_id;

    const [job] = await db
      .insert(joborder)
      .values({ customer_id: customerId, status: 'Pending' })
      .returning({ joborder_id: joborder.joborder_id });
    joborderId = job.joborder_id;

    const [laborType, partType] = await db
      .insert(service_Type)
      .values([
        {
          name: laborTypeName,
          description: 'Labor line for test',
          duration: '1h',
          is_active: true,
          customizable_fee: 500,
        },
        {
          name: partTypeName,
          description: 'Part line for test',
          duration: '1h',
          is_active: true,
          customizable_fee: 150,
        },
      ])
      .returning({ service_type_id: service_Type.service_type_id });
    laborTypeId = laborType.service_type_id;
    partTypeId = partType.service_type_id;
  });

  afterAll(async () => {
    if (createdServiceId) {
      await db
        .delete(serviceLineItem)
        .where(eq(serviceLineItem.service_id, createdServiceId));
      await db
        .delete(assignedEmployees)
        .where(eq(assignedEmployees.service_id, createdServiceId));
      await db.delete(service).where(eq(service.service_id, createdServiceId));
    }
    await db
      .delete(service_Type)
      .where(inArray(service_Type.service_type_id, [laborTypeId, partTypeId]));
    await db.delete(joborder).where(eq(joborder.joborder_id, joborderId));
    await db.delete(customer).where(eq(customer.customer_id, customerId));
    await db.delete(employeeLog).where(eq(employeeLog.employee_id, employeeId));
    await db.delete(employee).where(eq(employee.employee_id, employeeId));
    await db
      .delete(employeeRoles)
      .where(eq(employeeRoles.user_id, actorUserId));
    await db.delete(users).where(eq(users.user_id, actorUserId));
    await pool.end();
  });

  it('persists device type, issue description and multiple labor/parts lines with a computed total', async () => {
    const response = await request(app)
      .post(`/api/v1/sms/joborder/${joborderId}/service`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        service_type_id: laborTypeId,
        joborder_id: joborderId,
        uuid: `test-uuid-${Date.now()}`,
        fee: 500,
        service_status: 'Pending',
        device_type: 'Laptop',
        issue_description: 'Screen flickers intermittently',
        line_items: [
          { service_type_id: laborTypeId, quantity: 1 },
          { service_type_id: partTypeId, quantity: 2 },
        ],
        assigned: [{ employee_id: employeeId }],
        user_id: employeeId,
      });

    expect(response.status).toBe(200);

    const [createdService] = await db
      .select()
      .from(service)
      .where(eq(service.joborder_id, joborderId));
    expect(createdService).toBeDefined();
    createdServiceId = createdService.service_id;

    expect(createdService.device_type).toBe('Laptop');
    expect(createdService.issue_description).toBe(
      'Screen flickers intermittently',
    );
    // 1 * 500 + 2 * 150 = 800
    expect(createdService.total_cost_price).toBe(800);

    const lineItems = await db
      .select()
      .from(serviceLineItem)
      .where(eq(serviceLineItem.service_id, createdServiceId));

    expect(lineItems).toHaveLength(2);
    const laborLine = lineItems.find(
      (item) => item.service_type_id === laborTypeId,
    );
    const partLine = lineItems.find(
      (item) => item.service_type_id === partTypeId,
    );
    expect(laborLine?.quantity).toBe(1);
    expect(laborLine?.line_total).toBe(500);
    expect(partLine?.quantity).toBe(2);
    expect(partLine?.line_total).toBe(300);
  });

  it('returns the persisted line items and total when reading the service back', async () => {
    const response = await request(app)
      .get(`/api/v1/sms/joborder/${joborderId}/service/${createdServiceId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    const [returnedService] = response.body.data;
    expect(returnedService.total_cost_price).toBe(800);
    expect(returnedService.line_items).toHaveLength(2);
  });
});
