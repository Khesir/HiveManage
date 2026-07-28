import { and, eq, isNull } from 'drizzle-orm';
import { db } from '@/drizzle/pool';
import { employeeLocation } from '@/drizzle/schema/ems';
import { AuthenticatedCaller } from '@/src/auth/rbac.middleware';

// Admins are unrestricted; everyone else is locked to their assigned
// location(s) (see employee_location table / issue: employee location lock).
// `auth` is undefined when RequireRole is stubbed out (NODE_ENV=development),
// in which case there's nothing to enforce — matches that existing convention.
export async function canAccessLocation(
  auth: AuthenticatedCaller | undefined,
  locationId: number,
): Promise<boolean> {
  if (!auth) return true;
  if (auth.role === 'Admin') return true;
  if (!auth.employee_id) return false;

  const [link] = await db
    .select({ location_id: employeeLocation.location_id })
    .from(employeeLocation)
    .where(
      and(
        eq(employeeLocation.employee_id, auth.employee_id),
        eq(employeeLocation.location_id, locationId),
        isNull(employeeLocation.deleted_at),
      ),
    );
  return Boolean(link);
}

export async function getAccessibleLocationIds(
  auth: AuthenticatedCaller | undefined,
): Promise<number[] | 'all'> {
  if (!auth || auth.role === 'Admin') return 'all';
  if (!auth.employee_id) return [];

  const links = await db
    .select({ location_id: employeeLocation.location_id })
    .from(employeeLocation)
    .where(
      and(
        eq(employeeLocation.employee_id, auth.employee_id),
        isNull(employeeLocation.deleted_at),
      ),
    );
  return links.map((link) => link.location_id);
}
