import { NextFunction, Response, Request } from 'express';
import { and, eq, isNull } from 'drizzle-orm';

import { verifyAuthToken } from '@/lib/jwt';
import { db } from '@/drizzle/pool';
import { employeeRoles, roles } from '@/drizzle/schema/ems';

export interface AuthenticatedCaller {
  user_id: number;
  role: string;
  employee_id: number | null;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth?: AuthenticatedCaller;
    }
  }
}

export function RequireRole(...allowedRoles: string[]) {
  return async function (req: Request, res: Response, next: NextFunction) {
    const environment = process.env.NODE_ENV || 'development';
    if (environment === 'development') {
      return next();
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res
        .status(401)
        .json({ message: 'Missing or invalid Authorization header' });
    }

    const token = authHeader.split(' ')[1];
    try {
      const payload = verifyAuthToken(token);

      const [link] = await db
        .select({
          roleName: roles.name,
          employeeId: employeeRoles.employee_id,
        })
        .from(employeeRoles)
        .innerJoin(roles, eq(roles.role_id, employeeRoles.role_id))
        .where(
          and(
            eq(employeeRoles.user_id, payload.user_id),
            isNull(employeeRoles.deleted_at),
          ),
        );

      if (!link || !allowedRoles.includes(link.roleName as string)) {
        return res
          .status(403)
          .json({ message: 'Forbidden: role not permitted for this route' });
      }

      req.auth = {
        user_id: payload.user_id,
        role: link.roleName as string,
        employee_id: link.employeeId,
      };

      return next();
    } catch (error) {
      console.error('RequireRole error:', error);
      return res
        .status(403)
        .json({ message: 'Forbidden: unable to resolve role' });
    }
  };
}
