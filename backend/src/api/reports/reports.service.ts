import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { and, eq, isNull } from 'drizzle-orm';
import { SchemaType } from '@/drizzle/schema/type';
import { service, assignedEmployees } from '@/drizzle/schema/services';
import { employee } from '@/drizzle/schema/ems';

const MS_PER_HOUR = 1000 * 60 * 60;

export interface TechnicianProductivity {
  employee_id: number;
  name: string;
  completed: number;
  avg_turnaround_hours: number;
}

export class ReportsService {
  private db: PostgresJsDatabase<SchemaType>;

  constructor(db: PostgresJsDatabase<SchemaType>) {
    this.db = db;
  }

  async getTechnicianProductivity(): Promise<TechnicianProductivity[]> {
    const rows = await this.db
      .select({
        employee_id: employee.employee_id,
        firstname: employee.firstname,
        lastname: employee.lastname,
        created_at: service.created_at,
        last_updated: service.last_updated,
      })
      .from(service)
      .innerJoin(
        assignedEmployees,
        eq(assignedEmployees.service_id, service.service_id),
      )
      .innerJoin(
        employee,
        eq(employee.employee_id, assignedEmployees.employee_id),
      )
      .where(
        and(
          eq(service.service_status, 'Completed'),
          isNull(service.deleted_at),
          isNull(assignedEmployees.deleted_at),
          isNull(employee.deleted_at),
        ),
      );

    const byEmployee = new Map<
      number,
      { name: string; completed: number; totalTurnaroundHours: number }
    >();

    rows.forEach((row) => {
      const empId = row.employee_id;
      const name = `${row.firstname ?? ''} ${row.lastname ?? ''}`.trim();
      const createdAt = row.created_at ? new Date(row.created_at) : null;
      const lastUpdated = row.last_updated ? new Date(row.last_updated) : null;
      const turnaroundHours =
        createdAt && lastUpdated
          ? (lastUpdated.getTime() - createdAt.getTime()) / MS_PER_HOUR
          : 0;

      if (!byEmployee.has(empId)) {
        byEmployee.set(empId, { name, completed: 0, totalTurnaroundHours: 0 });
      }
      const entry = byEmployee.get(empId)!;
      entry.completed += 1;
      entry.totalTurnaroundHours += turnaroundHours;
    });

    return Array.from(byEmployee.entries()).map(([employee_id, entry]) => ({
      employee_id,
      name: entry.name,
      completed: entry.completed,
      avg_turnaround_hours:
        Math.round((entry.totalTurnaroundHours / entry.completed) * 10) / 10,
    }));
  }
}
