import 'dotenv/config';
import request from 'supertest';
import { eq } from 'drizzle-orm';

import app from '@/src/app';
import { signAuthToken } from '@/lib/jwt';
import { db, pool } from '@/drizzle/pool';
import { employeeRoles, roles, users, employee } from '@/drizzle/schema/ems';
import { service, assignedEmployees } from '@/drizzle/schema/services';

describe('GET /api/v1/reports/technician-productivity', () => {
  const actorEmail = `reports-test-admin-${Date.now()}@example.com`;
  const techEmail = `reports-test-tech-${Date.now()}@example.com`;
  let actorUserId: number;
  let authToken: string;
  let techEmployeeId: number;
  let completedServiceId: number;
  let pendingServiceId: number;

  const EXPECTED_TURNAROUND_HOURS = 3;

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

    const [techEmployee] = await db
      .insert(employee)
      .values({
        firstname: 'Reports',
        lastname: 'Tester',
        email: techEmail,
      })
      .returning({ employee_id: employee.employee_id });
    techEmployeeId = techEmployee.employee_id;

    const createdAt = new Date('2026-01-01T00:00:00.000Z');
    const lastUpdated = new Date(
      createdAt.getTime() + EXPECTED_TURNAROUND_HOURS * 60 * 60 * 1000,
    );

    const [completedService] = await db
      .insert(service)
      .values({
        uuid: `reports-test-completed-${Date.now()}`,
        service_status: 'Completed',
        created_at: createdAt,
        last_updated: lastUpdated,
      })
      .returning({ service_id: service.service_id });
    completedServiceId = completedService.service_id;

    const [pendingService] = await db
      .insert(service)
      .values({
        uuid: `reports-test-pending-${Date.now()}`,
        service_status: 'Pending',
        created_at: createdAt,
        last_updated: lastUpdated,
      })
      .returning({ service_id: service.service_id });
    pendingServiceId = pendingService.service_id;

    await db.insert(assignedEmployees).values([
      {
        service_id: completedServiceId,
        employee_id: techEmployeeId,
        is_leader: true,
      },
      {
        service_id: pendingServiceId,
        employee_id: techEmployeeId,
        is_leader: true,
      },
    ]);
  });

  afterAll(async () => {
    await db
      .delete(assignedEmployees)
      .where(eq(assignedEmployees.employee_id, techEmployeeId));
    await db.delete(service).where(eq(service.service_id, completedServiceId));
    await db.delete(service).where(eq(service.service_id, pendingServiceId));
    await db.delete(employee).where(eq(employee.employee_id, techEmployeeId));
    await db
      .delete(employeeRoles)
      .where(eq(employeeRoles.user_id, actorUserId));
    await db.delete(users).where(eq(users.user_id, actorUserId));
    await pool.end();
  });

  it('returns only completed services grouped by employee with correct average turnaround', async () => {
    const response = await request(app)
      .get('/api/v1/reports/technician-productivity')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('Success');

    const entry = response.body.data.find(
      (row: { employee_id: number }) => row.employee_id === techEmployeeId,
    );
    expect(entry).toBeDefined();
    // The Pending service must not be counted, only the Completed one.
    expect(entry.completed).toBe(1);
    expect(entry.name).toBe('Reports Tester');
    expect(entry.avg_turnaround_hours).toBeCloseTo(
      EXPECTED_TURNAROUND_HOURS,
      1,
    );
  });
});
