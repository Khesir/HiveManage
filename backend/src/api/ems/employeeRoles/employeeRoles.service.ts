import {
  and,
  asc,
  desc,
  eq,
  inArray,
  isNull,
  like,
  or,
  sql,
} from 'drizzle-orm';

import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import {
  CreateEmployeeRoles,
  Status,
  UpdateEmployeeRoles,
} from './employeeRoles.model';
import { StorageService } from '@/lib/storage.service';
import { hashPassword } from '@/lib/password';
import { CreateEmployee } from '../employee/employee/employee.model';
import { PersonalInformation } from '../employee/personal_information/personalInformation.model';
import { EmploymentInformation } from '../employee/employmentInformation/employmentInformation.model';
import {
  employee,
  employmentInformation,
  personalInformation,
  roles,
  position,
  employeeRoles,
  employeeLocation,
  users,
} from '@/drizzle/schema/ems';
import { location } from '@/drizzle/schema/ims/schema/location/location.schema';
import { SchemaType } from '@/drizzle/schema/type';

const DEFAULT_ACCOUNT_PASSWORD = '123456789';

export class EmployeeRolesService {
  private db: PostgresJsDatabase<SchemaType>;
  private storageService: StorageService;
  constructor(db: PostgresJsDatabase<SchemaType>) {
    this.db = db;
    this.storageService = StorageService.getInstance();
  }

  // Locations an employee is locked to. Used by the frontend location
  // switcher / product scoping — Admins bypass this restriction client-side.
  private async getLocationsByEmployeeIds(employeeIds: number[]) {
    const map = new Map<number, (typeof location.$inferSelect)[]>();
    if (employeeIds.length === 0) return map;

    const rows = await this.db
      .select({ employee_id: employeeLocation.employee_id, location })
      .from(employeeLocation)
      .innerJoin(location, eq(location.location_id, employeeLocation.location_id))
      .where(
        and(
          inArray(employeeLocation.employee_id, employeeIds),
          isNull(employeeLocation.deleted_at),
        ),
      );

    for (const row of rows) {
      const existing = map.get(row.employee_id) ?? [];
      existing.push(row.location);
      map.set(row.employee_id, existing);
    }
    return map;
  }

  async createEmployeeAccount(
    data: CreateEmployeeRoles,
    file: Express.Multer.File | undefined,
  ) {
    return this.db.transaction(async (tx) => {
      // Insert employee for base
      let filePath = undefined;
      if (file) {
        filePath = await this.storageService.uploadImage(file);
      }
      const [newEmployee] = await tx
        .insert(employee)
        .values({
          firstname: data.employee_firstname,
          middlename: data.employee_middlename,
          lastname: data.employee_lastname,
          email: data.employee_email,
          position_id: Number(data.employee_position_id),
          profile_link: filePath,
        } as CreateEmployee)
        .returning({ employee_id: employee.employee_id });

      await tx.insert(employmentInformation).values({
        employee_id: newEmployee.employee_id,
        department_id: Number(data.employment_information_department_id),
        designation_id: Number(data.employment_information_designation_id),
        employee_status: data.employment_information_employee_status,
        employee_type: data.employment_information_employee_type,
      } as EmploymentInformation);

      await tx.insert(personalInformation).values({
        employee_id: newEmployee.employee_id,
        birthday: data.personal_information_birthday,
        phone: data.personal_information_phone,
        sex: data.personal_information_sex,
        address_line: data.personal_information_address_line,
        postal_code: data.personal_information_postal_code,
      } as PersonalInformation);

      const password_hash = await hashPassword(DEFAULT_ACCOUNT_PASSWORD);
      const [newUser] = await tx
        .insert(users)
        .values({ email: data.employee_email, password_hash })
        .returning({ user_id: users.user_id });

      await tx.insert(employeeRoles).values({
        employee_id: Number(newEmployee.employee_id),
        role_id: Number(data.employee_role_role_id),
        user_id: newUser.user_id,
        status: 'Offline',
      });

      if (data.location_ids && data.location_ids.length > 0) {
        await tx.insert(employeeLocation).values(
          data.location_ids.map((location_id) => ({
            employee_id: newEmployee.employee_id,
            location_id,
          })),
        );
      }
    });
  }

  async updateEmployeeAccount(
    data: UpdateEmployeeRoles,
    employee_role_id: string,
  ) {
    return this.db.transaction(async (tx) => {
      const [link] = await tx
        .select({
          employee_id: employeeRoles.employee_id,
          user_id: employeeRoles.user_id,
        })
        .from(employeeRoles)
        .where(
          and(
            eq(employeeRoles.employee_roles_id, Number(employee_role_id)),
            isNull(employeeRoles.deleted_at),
          ),
        );

      if (!link) {
        throw new Error('Employee account not found');
      }

      if (link.employee_id) {
        await tx
          .update(employee)
          .set({ email: data.employee_email })
          .where(eq(employee.employee_id, link.employee_id));
      }

      if (link.user_id) {
        await tx
          .update(users)
          .set({
            email: data.employee_email,
            ...(data.force_password_reset !== undefined
              ? { must_reset_password: data.force_password_reset }
              : {}),
          })
          .where(eq(users.user_id, link.user_id));
      }

      await tx
        .update(employeeRoles)
        .set({ role_id: data.employee_role_role_id })
        .where(eq(employeeRoles.employee_roles_id, Number(employee_role_id)));
    });
  }

  async updateStatus(data: Status, employee_role_id: string) {
    await this.db
      .update(employeeRoles)
      .set(data)
      .where(eq(employeeRoles.employee_roles_id, Number(employee_role_id)));
  }

  async getAllEmployeeAccount(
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
    const conditions = [isNull(employeeRoles.deleted_at)];
    const employeeIds: number[] = [];
    const employeePosIDs: number[] = [];
    // Name Filter
    if (fullname) {
      const likeFullname = `%${fullname}%`;
      const nameConditions = or(
        like(employee.firstname, likeFullname),
        like(employee.middlename, likeFullname),
        like(employee.lastname, likeFullname),
      );
      const employeeData = await this.db
        .select()
        .from(employee)
        .where(and(nameConditions, isNull(employee.deleted_at)));
      employeeIds.push(...employeeData.map((emp) => emp.employee_id));

      if (employeeIds.length > 0) {
        conditions.push(inArray(employeeRoles.employee_id, employeeIds));
      }
    }
    // Status Filter
    if (status) {
      conditions.push(eq(employeeRoles.status, status));
    }
    // Employee ID Filter
    if (employee_id) {
      conditions.push(eq(employeeRoles.employee_id, Number(employee_id)));
    }
    // User ID Filter
    if (user_id) {
      conditions.push(eq(employeeRoles.user_id, Number(user_id)));
    }
    // Role Filter
    if (role_id) {
      conditions.push(eq(roles.role_id, Number(role_id)));
    }
    // Position Filter
    if (position_id) {
      const empPos = await this.db
        .select()
        .from(employee)
        .where(
          and(
            eq(employee.position_id, Number(position_id)),
            isNull(employee.deleted_at),
          ),
        );
      employeePosIDs.push(...empPos.map((emp) => emp.employee_id));
      if (employeePosIDs.length > 0) {
        conditions.push(inArray(employeeRoles.employee_id, employeePosIDs));
      }
    }

    const totalCountQuery = await this.db
      .select({
        count: sql<number>`COUNT(*)`,
      })
      .from(employeeRoles)
      .where(and(...conditions));

    const totalData = totalCountQuery[0].count;

    const query = this.db
      .select()
      .from(employeeRoles)
      .leftJoin(employee, eq(employee.employee_id, employeeRoles.employee_id))
      .leftJoin(roles, eq(roles.role_id, employeeRoles.role_id))
      .leftJoin(position, eq(position.position_id, employee.position_id))
      .where(and(...conditions))
      .orderBy(
        sort === 'asc'
          ? asc(employeeRoles.created_at)
          : desc(employeeRoles.created_at),
      );
    if (!no_pagination) {
      query.limit(limit).offset(offset);
    }

    const result = await query;
    const locationsByEmployeeId = await this.getLocationsByEmployeeIds(
      result
        .map((row) => row.employee?.employee_id)
        .filter((id): id is number => id !== undefined),
    );
    const employeeaccountWithDetails = result.map((row) => ({
      employee_roles_id: row.employee_roles.employee_roles_id,
      employee: {
        employee_id: row.employee?.employee_id,
        position: {
          position_id: row.position?.position_id,
          name: row.position?.name,
          created_at: row.position?.created_at,
          last_updated: row.position?.last_updated,
          deleted_at: row.position?.deleted_at,
        },
        firstname: row.employee?.firstname,
        middlename: row.employee?.middlename,
        lastname: row.employee?.lastname,
        email: row.employee?.email,
        profile_link: row.employee?.profile_link,
        created_at: row.employee?.created_at,
        last_updated: row.employee?.last_updated,
        deleted_at: row.employee?.deleted_at,
      },
      role: {
        role_id: row.roles?.role_id,
        name: row.roles?.name,
        created_at: row.roles?.created_at,
        last_updated: row.roles?.last_updated,
        deleted_at: row.roles?.deleted_at,
      },
      status: row.employee_roles?.status,
      locations: locationsByEmployeeId.get(row.employee?.employee_id ?? -1) ?? [],
      created_at: row.employee_roles.created_at,
      last_updated: row.employee_roles.last_updated,
      deleted_at: row.employee_roles.deleted_at,
    }));
    return { totalData, employeeaccountWithDetails };
  }

  async getEmployeeAccountById(employee_roles_id: string) {
    const result = await this.db
      .select()
      .from(employeeRoles)
      .leftJoin(employee, eq(employee.employee_id, employeeRoles.employee_id))
      .leftJoin(roles, eq(roles.role_id, employeeRoles.role_id))
      .leftJoin(position, eq(position.position_id, employee.position_id))
      .where(
        and(
          eq(employeeRoles.employee_roles_id, Number(employee_roles_id)),
          isNull(employeeRoles.deleted_at),
        ),
      );

    const locationsByEmployeeId = await this.getLocationsByEmployeeIds(
      result
        .map((row) => row.employee?.employee_id)
        .filter((id): id is number => id !== undefined),
    );
    const employeeaccountWithDetails = result.map((row) => ({
      employee_roles_id: row.employee_roles.employee_roles_id,
      employee: {
        employee_id: row.employee?.employee_id,
        position: {
          position_id: row.position?.position_id,
          name: row.position?.name,
          created_at: row.position?.created_at,
          last_updated: row.position?.last_updated,
          deleted_at: row.position?.deleted_at,
        },
        firstname: row.employee?.firstname,
        middlename: row.employee?.middlename,
        lastname: row.employee?.lastname,
        profile_link: row.employee?.profile_link,
        created_at: row.employee?.created_at,
        last_updated: row.employee?.last_updated,
        deleted_at: row.employee?.deleted_at,
      },
      role: {
        role_id: row.roles?.role_id,
        name: row.roles?.name,
        created_at: row.roles?.created_at,
        last_updated: row.roles?.last_updated,
        deleted_at: row.roles?.deleted_at,
      },
      status: row.employee_roles?.status,
      locations: locationsByEmployeeId.get(row.employee?.employee_id ?? -1) ?? [],
      created_at: row.employee_roles.created_at,
      last_updated: row.employee_roles.last_updated,
      deleted_at: row.employee_roles.deleted_at,
    }));
    return employeeaccountWithDetails;
  }

  async deleteEmployeeAccount(paramsId: number): Promise<void> {
    await this.db
      .update(employeeRoles)
      .set({ deleted_at: new Date(Date.now()) })
      .where(eq(employeeRoles.employee_roles_id, paramsId));
  }
}
