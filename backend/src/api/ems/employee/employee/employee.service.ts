import { asc, desc, eq, isNull, and, sql, like, or } from 'drizzle-orm';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js/driver';

import { CreateEmployee, UpdateEmployee } from './employee.model';
import { StorageService } from '@/lib/storage.service';
import { SchemaType } from '@/drizzle/schema/type';
import {
  employee,
  personalInformation,
  employmentInformation,
  department,
  designation,
  employeeRoles,
  employeeLocation,
} from '@/drizzle/schema/ems';

export class EmployeeService {
  private db: PostgresJsDatabase<SchemaType>;
  private storageService: StorageService;

  constructor(db: PostgresJsDatabase<SchemaType>) {
    this.db = db;
    this.storageService = StorageService.getInstance();
  }
  async getAllEmployee(
    limit: number,
    sort: string,
    offset: number,
    fullname: string | undefined,
    no_pagination: boolean,
  ) {
    const conditions = [isNull(employee.deleted_at)];

    if (fullname) {
      const likeFullname = `%${fullname}%`; // Partial match
      const nameConditions = or(
        like(employee.firstname, likeFullname),
        like(employee.middlename, likeFullname),
        like(employee.lastname, likeFullname),
      );
      if (nameConditions) {
        conditions.push(nameConditions);
      }
    }

    const totalCountQuery = await this.db
      .select({
        count: sql<number>`COUNT(*)`,
      })
      .from(employee)
      .where(and(...conditions));

    const totalData = totalCountQuery[0].count;

    const query = this.db
      .select()
      .from(employee)
      .where(and(...conditions))
      .leftJoin(
        personalInformation,
        eq(personalInformation.employee_id, employee.employee_id),
      )
      .leftJoin(
        employmentInformation,
        eq(employmentInformation.employee_id, employee.employee_id),
      )
      .leftJoin(
        department,
        eq(department.department_id, employmentInformation.department_id),
      )
      .leftJoin(
        designation,
        eq(designation.designation_id, employmentInformation.designation_id),
      )
      .orderBy(
        sort === 'asc' ? asc(employee.employee_id) : desc(employee.employee_id),
      );
    if (!no_pagination) {
      query.limit(limit).offset(offset);
    }
    const result = await query;
    const employeeWithRelatedData = result.map((row) => ({
      employee: row.employee,
      personal_information: row.personal_info,
      employment_information: {
        ...row.employment_info,
        department: {
          ...row.department,
        },
        designation: {
          ...row.designation,
        },
      },
    }));
    return {
      totalData,
      employeeWithRelatedData,
    };
  }

  async createEmployee(data: CreateEmployee): Promise<void> {
    await this.db.insert(employee).values(data);
  }

  async getEmployeeById(paramsId: number) {
    const result = await this.db
      .select()
      .from(employee)
      .where(eq(employee.employee_id, paramsId))
      .leftJoin(
        personalInformation,
        eq(personalInformation.employee_id, employee.employee_id),
      )
      .leftJoin(
        employmentInformation,
        eq(employmentInformation.employee_id, employee.employee_id),
      )
      .leftJoin(
        department,
        eq(department.department_id, employmentInformation.department_id),
      )
      .leftJoin(
        designation,
        eq(designation.designation_id, employmentInformation.designation_id),
      );

    const locationLinks = await this.db
      .select({ location_id: employeeLocation.location_id })
      .from(employeeLocation)
      .where(
        and(
          eq(employeeLocation.employee_id, paramsId),
          isNull(employeeLocation.deleted_at),
        ),
      );
    const location_ids = locationLinks.map((link) => link.location_id);

    const employeeWithRelatedData = result.map((row) => ({
      employee: row.employee,
      personal_information: row.personal_info,
      employment_information: {
        ...row.employment_info,
        department: {
          ...row.department,
        },
        designation: {
          ...row.designation,
        },
      },
      location_ids,
    }));
    return employeeWithRelatedData;
  }

  async updateEmployee(
    paramsId: number,
    data: UpdateEmployee,
    file: Express.Multer.File | undefined,
  ) {
    return this.db.transaction(async (tx) => {
      // Update EmployeeRoles
      if (data.role_id) {
        await tx
          .update(employeeRoles)
          .set({ role_id: Number(data.role_id) })
          .where(eq(employeeRoles.employee_id, paramsId));
      }
      // Upload file
      let filePath = undefined;
      const empNewData = {
        ...data,
        position_id: data.position_id ? Number(data.position_id) : undefined,
      };
      delete empNewData['role_id'];
      delete empNewData['location_ids'];
      if (file) {
        filePath = await this.storageService.uploadImage(file);
        empNewData['profile_link'] = filePath;
      } else if (data.remove_image === 'true') {
        empNewData['profile_link'] = undefined;
      }
      //Update employee
      await tx
        .update(employee)
        .set(empNewData)
        .where(eq(employee.employee_id, paramsId));

      // Reassign locations (Admin-only, enforced by the /ems route gate) —
      // undefined means the caller didn't touch this field, so leave as-is.
      if (data.location_ids !== undefined) {
        await tx
          .delete(employeeLocation)
          .where(eq(employeeLocation.employee_id, paramsId));
        if (data.location_ids.length > 0) {
          await tx.insert(employeeLocation).values(
            data.location_ids.map((location_id) => ({
              employee_id: paramsId,
              location_id,
            })),
          );
        }
      }
    });
  }

  async deleteEmployeeById(employeeId: number): Promise<void> {
    await this.db
      .update(employee)
      .set({ deleted_at: new Date(Date.now()) })
      .where(eq(employee.employee_id, employeeId));
  }
}
