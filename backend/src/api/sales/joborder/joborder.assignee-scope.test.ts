import 'dotenv/config';
import request from 'supertest';
import { eq } from 'drizzle-orm';

import app from '@/src/app';
import { signAuthToken } from '@/lib/jwt';
import { db, pool } from '@/drizzle/pool';
import { employee, employeeRoles, roles, users } from '@/drizzle/schema/ems';
import { service, assignedEmployees } from '@/drizzle/schema/services';
import { joborder } from '@/drizzle/schema/services/schema/service/joborder.schema';

// NODE_ENV is 'test' under Jest (not 'development'), so RequireRole is
// actually enforced here — /sms/joborder allows Admin/Tech only. The actor
// token needs a real users/employeeRoles fixture, same pattern as
// rbac.middleware.test.ts.
describe('GET /api/v1/sms/joborder?assignee_id=', () => {
  let authToken: string;
  let actorUserId: number;
  const techAEmail = `joborder-scope-techA-${Date.now()}@example.com`;
  const techBEmail = `joborder-scope-techB-${Date.now()}@example.com`;
  let techAEmployeeId: number;
  let techBEmployeeId: number;
  let joborderAId: number;
  let joborderBId: number;
  let serviceAId: number;
  let serviceBId: number;

  beforeAll(async () => {
    const [techRole] = await db
      .select()
      .from(roles)
      .where(eq(roles.name, 'Tech'));

    const [techAEmployee] = await db
      .insert(employee)
      .values({
        firstname: 'Scope',
        lastname: 'TechA',
        email: techAEmail,
      })
      .returning({ employee_id: employee.employee_id });
    techAEmployeeId = techAEmployee.employee_id;

    const [techBEmployee] = await db
      .insert(employee)
      .values({
        firstname: 'Scope',
        lastname: 'TechB',
        email: techBEmail,
      })
      .returning({ employee_id: employee.employee_id });
    techBEmployeeId = techBEmployee.employee_id;

    // The actor IS techA: their employeeRoles row links their user account
    // to techA's employee record, same as a real logged-in technician.
    const actorEmail = `joborder-scope-actor-${Date.now()}@example.com`;
    const [actorUser] = await db
      .insert(users)
      .values({ email: actorEmail, password_hash: 'not-a-real-hash' })
      .returning({ user_id: users.user_id });
    actorUserId = actorUser.user_id;

    await db.insert(employeeRoles).values({
      role_id: techRole.role_id,
      user_id: actorUserId,
      employee_id: techAEmployeeId,
      status: 'Offline',
    });

    authToken = signAuthToken({ user_id: actorUserId, email: actorEmail });

    const [joborderA] = await db
      .insert(joborder)
      .values({ status: 'In Progress' })
      .returning({ joborder_id: joborder.joborder_id });
    joborderAId = joborderA.joborder_id;

    const [joborderB] = await db
      .insert(joborder)
      .values({ status: 'In Progress' })
      .returning({ joborder_id: joborder.joborder_id });
    joborderBId = joborderB.joborder_id;

    const [serviceA] = await db
      .insert(service)
      .values({
        uuid: `joborder-scope-service-a-${Date.now()}`,
        service_status: 'Pending',
        joborder_id: joborderAId,
      })
      .returning({ service_id: service.service_id });
    serviceAId = serviceA.service_id;

    const [serviceB] = await db
      .insert(service)
      .values({
        uuid: `joborder-scope-service-b-${Date.now()}`,
        service_status: 'Pending',
        joborder_id: joborderBId,
      })
      .returning({ service_id: service.service_id });
    serviceBId = serviceB.service_id;

    await db.insert(assignedEmployees).values([
      {
        service_id: serviceAId,
        employee_id: techAEmployeeId,
        is_leader: true,
      },
      {
        service_id: serviceBId,
        employee_id: techBEmployeeId,
        is_leader: true,
      },
    ]);
  });

  afterAll(async () => {
    await db
      .delete(assignedEmployees)
      .where(eq(assignedEmployees.service_id, serviceAId));
    await db
      .delete(assignedEmployees)
      .where(eq(assignedEmployees.service_id, serviceBId));
    await db.delete(service).where(eq(service.service_id, serviceAId));
    await db.delete(service).where(eq(service.service_id, serviceBId));
    await db.delete(joborder).where(eq(joborder.joborder_id, joborderAId));
    await db.delete(joborder).where(eq(joborder.joborder_id, joborderBId));
    await db.delete(employeeRoles).where(eq(employeeRoles.user_id, actorUserId));
    await db.delete(users).where(eq(users.user_id, actorUserId));
    await db
      .delete(employee)
      .where(eq(employee.employee_id, techAEmployeeId));
    await db
      .delete(employee)
      .where(eq(employee.employee_id, techBEmployeeId));
    await pool.end();
  });

  it('returns only the job orders assigned to the requesting technician (own id)', async () => {
    const response = await request(app)
      .get(`/api/v1/sms/joborder?assignee_id=${techAEmployeeId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('Success');

    const returnedIds = response.body.data.map(
      (row: { joborder_id: number }) => row.joborder_id,
    );
    expect(returnedIds).toContain(joborderAId);
    expect(returnedIds).not.toContain(joborderBId);
  });

  it('does NOT let a Tech caller pull a different technician\'s job orders by substituting assignee_id (IDOR)', async () => {
    // Actor is techA. Requesting techB's assignee_id must not leak techB's
    // job orders back to techA — the server must derive the scoping id from
    // the authenticated session, not trust the client-supplied value.
    const response = await request(app)
      .get(`/api/v1/sms/joborder?assignee_id=${techBEmployeeId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);

    const returnedIds = response.body.data.map(
      (row: { joborder_id: number }) => row.joborder_id,
    );
    expect(returnedIds).not.toContain(joborderBId);
  });

  it('returns all job orders when assignee_id is not provided', async () => {
    const response = await request(app)
      .get('/api/v1/sms/joborder?no_pagination=true')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    const returnedIds = response.body.data.map(
      (row: { joborder_id: number }) => row.joborder_id,
    );
    expect(returnedIds).toContain(joborderAId);
    expect(returnedIds).toContain(joborderBId);
  });
});
