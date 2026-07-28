import 'dotenv/config';
import request from 'supertest';
import { eq, inArray } from 'drizzle-orm';

import app from '@/src/app';
import { signAuthToken } from '@/lib/jwt';
import { db, pool } from '@/drizzle/pool';
import { employee, employeeRoles, roles, users } from '@/drizzle/schema/ems';
import { location, product, productLocationStock } from '@/drizzle/schema/ims';
import { productDetails } from '@/drizzle/schema/ims/schema/product/productDetails.schema';
import { ProductLog } from '@/drizzle/schema/records';
import { employeeLog } from '@/drizzle/schema/records/schema/employeeLog';
import {
  notification,
  notificationRecipient,
} from '@/drizzle/schema/notifications';
import { assignedEmployees } from '@/drizzle/schema/services';
import { AssignedEmployeeService } from '@/src/api/sales/joborder/services/assignedemployees/assignedemployees.service';

describe('Notifications backend', () => {
  const actorEmail = `notif-test-admin-${Date.now()}@example.com`;
  const adminAEmail = `notif-test-admin-a-${Date.now()}@example.com`;
  const adminBEmail = `notif-test-admin-b-${Date.now()}@example.com`;
  const techEmail = `notif-test-tech-${Date.now()}@example.com`;
  const productName = `Notif Test Product ${Date.now()}`;
  const locationName = `Notif Test Location ${Date.now()}`;

  let actorUserId: number;
  let authToken: string;
  let adminAEmployeeId: number;
  let adminBUserId: number;
  let adminBEmployeeId: number;
  let techEmployeeId: number;
  let locationId: number;
  let productId: number;
  const createdNotificationIds: number[] = [];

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

    // Admin employee A: linked to the Admin role via employeeRoles.employee_id,
    // this is the fan-out target for the low-stock trigger.
    const [adminAEmployee] = await db
      .insert(employee)
      .values({
        firstname: 'Admin',
        lastname: 'A',
        email: adminAEmail,
      })
      .returning({ employee_id: employee.employee_id });
    adminAEmployeeId = adminAEmployee.employee_id;

    await db.insert(employeeRoles).values({
      role_id: adminRole.role_id,
      employee_id: adminAEmployeeId,
      status: 'Offline',
    });

    // Admin employee B: second Admin, to prove fan-out reaches every Admin
    // and that marking read for A doesn't affect B.
    const [adminBUser] = await db
      .insert(users)
      .values({ email: adminBEmail, password_hash: 'not-a-real-hash' })
      .returning({ user_id: users.user_id });
    adminBUserId = adminBUser.user_id;

    const [adminBEmployee] = await db
      .insert(employee)
      .values({
        firstname: 'Admin',
        lastname: 'B',
        email: adminBEmail,
      })
      .returning({ employee_id: employee.employee_id });
    adminBEmployeeId = adminBEmployee.employee_id;

    await db.insert(employeeRoles).values({
      role_id: adminRole.role_id,
      employee_id: adminBEmployeeId,
      user_id: adminBUserId,
      status: 'Offline',
    });

    const [techEmployee] = await db
      .insert(employee)
      .values({
        firstname: 'Tech',
        lastname: 'Employee',
        email: techEmail,
      })
      .returning({ employee_id: employee.employee_id });
    techEmployeeId = techEmployee.employee_id;

    const [loc] = await db
      .insert(location)
      .values({ name: locationName })
      .returning({ location_id: location.location_id });
    locationId = loc.location_id;
  });

  afterAll(async () => {
    if (createdNotificationIds.length > 0) {
      await db
        .delete(notificationRecipient)
        .where(
          inArray(
            notificationRecipient.notification_id,
            createdNotificationIds,
          ),
        );
      await db
        .delete(notification)
        .where(inArray(notification.notification_id, createdNotificationIds));
    }
    await db
      .delete(assignedEmployees)
      .where(eq(assignedEmployees.employee_id, techEmployeeId));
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
    // Soft-delete rather than hard-delete: other test files running in the
    // same parallel Jest run create products whose creation flow (issue 007)
    // auto-initializes a product_location_stock row in every active
    // Location, including this one, between its creation and this cleanup —
    // a hard DELETE can race an FK violation against those rows. Soft
    // deleting via `deleted_at` (the codebase's normal convention) avoids
    // the race entirely.
    await db
      .update(location)
      .set({ deleted_at: new Date() })
      .where(eq(location.location_id, locationId));
    await db
      .delete(employeeLog)
      .where(inArray(employeeLog.employee_id, [adminAEmployeeId]));
    await db
      .delete(employeeRoles)
      .where(
        inArray(employeeRoles.employee_id, [
          adminAEmployeeId,
          adminBEmployeeId,
        ]),
      );
    await db
      .delete(employeeRoles)
      .where(eq(employeeRoles.user_id, actorUserId));
    await db
      .delete(employee)
      .where(
        inArray(employee.employee_id, [
          adminAEmployeeId,
          adminBEmployeeId,
          techEmployeeId,
        ]),
      );
    await db
      .delete(users)
      .where(inArray(users.user_id, [actorUserId, adminBUserId]));
    await pool.end();
  });

  it('fans out a job assignment notification to the assigned employee', async () => {
    // Exercises AssignedEmployeeService directly: the top-level
    // /sms/assigned-employee route derives service_id from a job-order path
    // param that doesn't exist on that flat route (pre-existing bug, flagged
    // separately) — out of scope to fix here, so we call the service that
    // owns the trigger logic under test.
    const assignedEmployeeService = new AssignedEmployeeService(db);
    await assignedEmployeeService.createAssignedEmployees({
      employee_id: techEmployeeId,
      is_leader: false,
      assigned_by: adminAEmployeeId,
    });

    const list = await request(app)
      .get(`/api/v1/notifications/employee/${techEmployeeId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(list.status).toBe(200);
    const jobNotification = list.body.data.find(
      (n: { type: string }) => n.type === 'job_assignment',
    );
    expect(jobNotification).toBeDefined();
    expect(jobNotification.is_read).toBe(false);
    createdNotificationIds.push(jobNotification.notification_id);
  });

  it('creates exactly one low-stock notification visible to all Admins', async () => {
    const productResponse = await request(app)
      .post('/api/v1/ims/product')
      .set('Authorization', `Bearer ${authToken}`)
      .field('name', productName)
      .field('is_serialize', 'false')
      .field('status', 'Available')
      .field('selling_price', '100')
      .field('re_order_level', '5')
      .field('user', String(adminAEmployeeId));

    expect(productResponse.status).toBe(201);

    const [created] = await db
      .select()
      .from(product)
      .where(eq(product.name, productName));
    productId = created.product_id;

    await db
      .update(product)
      .set({ re_order_level: 5 })
      .where(eq(product.product_id, productId));

    // Cross the threshold: start above it, then write at/below it.
    await request(app)
      .put(
        `/api/v1/ims/product/${productId}/productLocationStock/${locationId}`,
      )
      .set('Authorization', `Bearer ${authToken}`)
      .send({ total_quantity: 10 });

    const crossing = await request(app)
      .put(
        `/api/v1/ims/product/${productId}/productLocationStock/${locationId}`,
      )
      .set('Authorization', `Bearer ${authToken}`)
      .send({ total_quantity: 3 });

    expect(crossing.status).toBe(200);

    const allNotifications = await db
      .select()
      .from(notification)
      .where(eq(notification.type, 'low_stock'));
    const thisProductsNotifications = allNotifications.filter((n) =>
      n.title?.includes(productName),
    );
    expect(thisProductsNotifications.length).toBe(1);
    createdNotificationIds.push(thisProductsNotifications[0].notification_id);

    const listA = await request(app)
      .get(`/api/v1/notifications/employee/${adminAEmployeeId}`)
      .set('Authorization', `Bearer ${authToken}`);
    const listB = await request(app)
      .get(`/api/v1/notifications/employee/${adminBEmployeeId}`)
      .set('Authorization', `Bearer ${authToken}`);

    const foundInA = listA.body.data.some(
      (n: { notification_id: number }) =>
        n.notification_id === thisProductsNotifications[0].notification_id,
    );
    const foundInB = listB.body.data.some(
      (n: { notification_id: number }) =>
        n.notification_id === thisProductsNotifications[0].notification_id,
    );
    expect(foundInA).toBe(true);
    expect(foundInB).toBe(true);
  });

  it('marking a notification read for one employee does not affect another recipient', async () => {
    const notificationId =
      createdNotificationIds[createdNotificationIds.length - 1];

    const markRead = await request(app)
      .patch(
        `/api/v1/notifications/${notificationId}/employee/${adminAEmployeeId}/read`,
      )
      .set('Authorization', `Bearer ${authToken}`);
    expect(markRead.status).toBe(200);

    const listA = await request(app)
      .get(`/api/v1/notifications/employee/${adminAEmployeeId}`)
      .set('Authorization', `Bearer ${authToken}`);
    const listB = await request(app)
      .get(`/api/v1/notifications/employee/${adminBEmployeeId}`)
      .set('Authorization', `Bearer ${authToken}`);

    const notifA = listA.body.data.find(
      (n: { notification_id: number }) => n.notification_id === notificationId,
    );
    const notifB = listB.body.data.find(
      (n: { notification_id: number }) => n.notification_id === notificationId,
    );

    expect(notifA.is_read).toBe(true);
    expect(notifB.is_read).toBe(false);
  });
});
