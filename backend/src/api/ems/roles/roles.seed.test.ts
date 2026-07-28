import { db, pool } from '@/drizzle/pool';
import { roles } from '@/drizzle/schema/ems';
import { like } from 'drizzle-orm';
import { seedEmployeesRole } from '@/drizzle/seed';

describe('roles seed', () => {
  afterAll(async () => {
    await db.delete(roles).where(like(roles.name, 'seed-test-%'));
    await pool.end();
  });

  it('seeds exactly the given roles', async () => {
    await seedEmployeesRole(db, [
      { name: 'seed-test-Admin' },
      { name: 'seed-test-Sales' },
      { name: 'seed-test-Tech' },
    ]);

    const seededRoles = await db
      .select({ name: roles.name })
      .from(roles)
      .where(like(roles.name, 'seed-test-%'));

    const names = seededRoles.map((r) => r.name).sort();
    expect(names).toEqual([
      'seed-test-Admin',
      'seed-test-Sales',
      'seed-test-Tech',
    ]);
  });
});
