import 'dotenv/config';
import request from 'supertest';
import { eq } from 'drizzle-orm';

import app from '@/src/app';
import { signAuthToken } from '@/lib/jwt';
import { db, pool } from '@/drizzle/pool';
import { employeeRoles, roles, users } from '@/drizzle/schema/ems';
import { customer } from '@/drizzle/schema/customer';
import { sales } from '@/drizzle/schema/sales';
import { payment } from '@/drizzle/schema/payment';
import { joborder } from '@/drizzle/schema/services/schema/service/joborder.schema';
import { service } from '@/drizzle/schema/services';
import { rentDetails } from '@/drizzle/schema/services/schema/service/services/rentDetails.schema';

// GET /api/v1/cms/customer/:customer_id/summary is gated to
// Admin/Sales/Tech, same auth fixture pattern as the other integration
// tests in this suite (see joborder.assignee-scope.test.ts).
describe('GET /api/v1/cms/customer/:customer_id/summary', () => {
  const actorEmail = `customer-summary-admin-${Date.now()}@example.com`;

  let actorUserId: number;
  let authToken: string;
  let customerId: number;
  let outstandingPaymentId: number;
  let settledPaymentId: number;
  let saleAId: number;
  let saleBId: number;
  let joborderId: number;
  let serviceId: number;
  let rentId: number;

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

    const [createdCustomer] = await db
      .insert(customer)
      .values({
        firstname: 'Summary',
        lastname: 'Fixture',
        standing: 'Active',
      })
      .returning({ customer_id: customer.customer_id });
    customerId = createdCustomer.customer_id;

    const [outstandingPayment] = await db
      .insert(payment)
      .values({
        amount: 500,
        paid_amount: 200,
        payment_method: 'Cash',
        payment_type: 'Sales',
        is_refund: false,
      })
      .returning({ payment_id: payment.payment_id });
    outstandingPaymentId = outstandingPayment.payment_id;

    const [settledPayment] = await db
      .insert(payment)
      .values({
        amount: 300,
        paid_amount: 300,
        payment_method: 'Cash',
        payment_type: 'Sales',
        is_refund: false,
      })
      .returning({ payment_id: payment.payment_id });
    settledPaymentId = settledPayment.payment_id;

    const [saleA] = await db
      .insert(sales)
      .values({
        customer_id: customerId,
        payment_id: outstandingPaymentId,
        status: 'Partially Completed',
        total_price: 500,
      })
      .returning({ sales_id: sales.sales_id });
    saleAId = saleA.sales_id;

    const [saleB] = await db
      .insert(sales)
      .values({
        customer_id: customerId,
        payment_id: settledPaymentId,
        status: 'Completed',
        total_price: 300,
      })
      .returning({ sales_id: sales.sales_id });
    saleBId = saleB.sales_id;

    const [createdJoborder] = await db
      .insert(joborder)
      .values({ customer_id: customerId, status: 'In Progress' })
      .returning({ joborder_id: joborder.joborder_id });
    joborderId = createdJoborder.joborder_id;

    const [createdService] = await db
      .insert(service)
      .values({
        uuid: `customer-summary-service-${Date.now()}`,
        service_status: 'In Progress',
        joborder_id: joborderId,
      })
      .returning({ service_id: service.service_id });
    serviceId = createdService.service_id;

    const [createdRent] = await db
      .insert(rentDetails)
      .values({
        service_id: serviceId,
        returned: false,
      })
      .returning({ rent_id: rentDetails.rent_id });
    rentId = createdRent.rent_id;
  });

  afterAll(async () => {
    await db.delete(rentDetails).where(eq(rentDetails.rent_id, rentId));
    await db.delete(service).where(eq(service.service_id, serviceId));
    await db.delete(joborder).where(eq(joborder.joborder_id, joborderId));
    await db.delete(sales).where(eq(sales.sales_id, saleAId));
    await db.delete(sales).where(eq(sales.sales_id, saleBId));
    await db
      .delete(payment)
      .where(eq(payment.payment_id, outstandingPaymentId));
    await db.delete(payment).where(eq(payment.payment_id, settledPaymentId));
    await db.delete(customer).where(eq(customer.customer_id, customerId));
    await db
      .delete(employeeRoles)
      .where(eq(employeeRoles.user_id, actorUserId));
    await db.delete(users).where(eq(users.user_id, actorUserId));
    await pool.end();
  });

  it('derives processed transactions, active payments, service and borrow status from real records', async () => {
    const response = await request(app)
      .get(`/api/v1/cms/customer/${customerId}/summary`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({
      processed_transactions: 2,
      active_payments: 1,
      has_service: true,
      has_borrowed_item: true,
    });
  });
});
