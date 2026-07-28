import { and, eq, isNull } from 'drizzle-orm';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import { db } from '@/drizzle/pool';
import { SchemaType } from '@/drizzle/schema/type';
import { users } from '@/drizzle/schema/ems';
import { comparePassword } from '@/lib/password';
import { signAuthToken, verifyAuthToken } from '@/lib/jwt';
import { Login } from './auth.model';
import { EmployeeRolesService } from '../api/ems/employeeRoles/employeeRoles.service';

export class AuthenticationService {
  private db: PostgresJsDatabase<SchemaType>;
  private employeeRolesService: EmployeeRolesService;

  constructor() {
    this.db = db;
    this.employeeRolesService = new EmployeeRolesService(db);
  }

  async login(data: Login) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(and(eq(users.email, data.email), isNull(users.deleted_at)));

    if (!user) {
      throw new Error('Invalid email or password');
    }

    const passwordMatches = await comparePassword(
      data.password,
      user.password_hash,
    );
    if (!passwordMatches) {
      throw new Error('Invalid email or password');
    }

    if (user.must_reset_password) {
      throw new Error('PASSWORD_RESET_REQUIRED');
    }

    const access_token = signAuthToken({
      user_id: user.user_id,
      email: user.email,
    });

    return {
      user: { id: String(user.user_id), email: user.email },
      session: { access_token },
    };
  }

  async getCurrentUser(token: string) {
    const payload = verifyAuthToken(token);

    const [user] = await this.db
      .select()
      .from(users)
      .where(and(eq(users.user_id, payload.user_id), isNull(users.deleted_at)));

    if (!user) {
      throw new Error('User not found');
    }

    return { id: String(user.user_id), email: user.email };
  }

  async getAllUser(
    sort: string,
    limit: number,
    offset: number,
    status: string | undefined,
    role_id: string | undefined,
    employee_id: string | undefined,
    user_id: string | undefined,
    fullname: string | undefined,
    position_id: string | undefined,
    no_pagination: boolean,
  ) {
    const data = await this.employeeRolesService.getAllEmployeeAccount(
      sort,
      limit,
      offset,
      status,
      role_id,
      employee_id,
      user_id,
      fullname,
      position_id,
      no_pagination,
    );
    return data;
  }
}
