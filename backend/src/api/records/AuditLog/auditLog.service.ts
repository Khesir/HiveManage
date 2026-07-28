import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { asc, desc, eq, isNull, sql } from 'drizzle-orm';
import { SchemaType } from '@/drizzle/schema/type';
import { employee } from '@/drizzle/schema/ems';
import { employeeLog } from '@/drizzle/schema/records/schema/employeeLog';
import { serviceLog } from '@/drizzle/schema/records/schema/serviceLog';
import { ProductLog } from '@/drizzle/schema/records';
import { OrderLog } from '@/drizzle/schema/ims/schema/order/orderLog.schema';
import { AUDIT_ENTITY_TYPE, AuditEntityType } from './auditLog.constants';

type EmployeeRow = typeof employee.$inferSelect;

export interface UnifiedAuditLogEntry {
  log_id: string;
  entity_type: AuditEntityType;
  entity_label: string;
  action: string | null;
  performed_by: EmployeeRow | null;
  created_at: Date | null;
}

export class AuditLogService {
  private db: PostgresJsDatabase<SchemaType>;

  constructor(db: PostgresJsDatabase<SchemaType>) {
    this.db = db;
  }

  // Fan-in: the four log tables have unrelated columns, so we fetch each
  // source's own top (offset + limit) rows (the standard k-way merge bound
  // for a sorted-stream merge), normalize them into one shape, then merge
  // and slice in memory rather than a cross-table SQL UNION.
  async getUnifiedLogs(sort: string, limit: number, offset: number) {
    const sortDirection = sort === 'asc' ? asc : desc;
    const fetchCount = offset + limit;

    const [
      employeeEntries,
      productEntries,
      serviceEntries,
      orderEntries,
      employeeTotal,
      productTotal,
      serviceTotal,
      orderTotal,
    ] = await Promise.all([
      this.fetchEmployeeLogs(fetchCount, sortDirection),
      this.fetchProductLogs(fetchCount, sortDirection),
      this.fetchServiceLogs(fetchCount, sortDirection),
      this.fetchOrderLogs(fetchCount, sortDirection),
      this.countEmployeeLogs(),
      this.countProductLogs(),
      this.countServiceLogs(),
      this.countOrderLogs(),
    ]);

    const merged = [
      ...employeeEntries,
      ...productEntries,
      ...serviceEntries,
      ...orderEntries,
    ].sort((a, b) => {
      const aTime = a.created_at?.getTime() ?? 0;
      const bTime = b.created_at?.getTime() ?? 0;
      return sort === 'asc' ? aTime - bTime : bTime - aTime;
    });

    const totalData =
      employeeTotal + productTotal + serviceTotal + orderTotal;

    return {
      totalData,
      data: merged.slice(offset, offset + limit),
    };
  }

  private async fetchEmployeeLogs(
    limit: number,
    sortDirection: typeof asc,
  ): Promise<UnifiedAuditLogEntry[]> {
    const rows = await this.db
      .select()
      .from(employeeLog)
      .leftJoin(employee, eq(employee.employee_id, employeeLog.performed_by))
      .where(isNull(employeeLog.deleted_at))
      .orderBy(sortDirection(employeeLog.created_at))
      .limit(limit);

    return rows.map((row) => ({
      log_id: `${AUDIT_ENTITY_TYPE.EMPLOYEE}-${row.employeeLog.employee_logs_id}`,
      entity_type: AUDIT_ENTITY_TYPE.EMPLOYEE,
      entity_label: `Employee #${row.employeeLog.employee_id}`,
      action: row.employeeLog.action,
      performed_by: row.employee,
      created_at: row.employeeLog.created_at,
    }));
  }

  private async fetchProductLogs(
    limit: number,
    sortDirection: typeof asc,
  ): Promise<UnifiedAuditLogEntry[]> {
    const rows = await this.db
      .select()
      .from(ProductLog)
      .leftJoin(employee, eq(employee.employee_id, ProductLog.performed_by))
      .where(isNull(ProductLog.deleted_at))
      .orderBy(sortDirection(ProductLog.created_at))
      .limit(limit);

    return rows.map((row) => ({
      log_id: `${AUDIT_ENTITY_TYPE.PRODUCT}-${row.ProductTransLog.product_log_id}`,
      entity_type: AUDIT_ENTITY_TYPE.PRODUCT,
      entity_label: `Product #${row.ProductTransLog.product_id}`,
      action: row.ProductTransLog.action,
      performed_by: row.employee,
      created_at: row.ProductTransLog.created_at,
    }));
  }

  private async fetchServiceLogs(
    limit: number,
    sortDirection: typeof asc,
  ): Promise<UnifiedAuditLogEntry[]> {
    const rows = await this.db
      .select()
      .from(serviceLog)
      .leftJoin(employee, eq(employee.employee_id, serviceLog.performed_by))
      .where(isNull(serviceLog.deleted_at))
      .orderBy(sortDirection(serviceLog.created_at))
      .limit(limit);

    return rows.map((row) => ({
      log_id: `${AUDIT_ENTITY_TYPE.SERVICE}-${row.serviceLog.service_log_id}`,
      entity_type: AUDIT_ENTITY_TYPE.SERVICE,
      entity_label: `Service #${row.serviceLog.service_id}`,
      action: row.serviceLog.action,
      performed_by: row.employee,
      created_at: row.serviceLog.created_at,
    }));
  }

  private async fetchOrderLogs(
    limit: number,
    sortDirection: typeof asc,
  ): Promise<UnifiedAuditLogEntry[]> {
    const rows = await this.db
      .select()
      .from(OrderLog)
      .leftJoin(employee, eq(employee.employee_id, OrderLog.performed_by))
      .where(isNull(OrderLog.deleted_at))
      .orderBy(sortDirection(OrderLog.created_at))
      .limit(limit);

    return rows.map((row) => ({
      log_id: `${AUDIT_ENTITY_TYPE.ORDER}-${row.order_log.order_log_id}`,
      entity_type: AUDIT_ENTITY_TYPE.ORDER,
      entity_label: `Order #${row.order_log.order_id}`,
      action: row.order_log.action_type,
      performed_by: row.employee,
      created_at: row.order_log.created_at,
    }));
  }

  private async countEmployeeLogs(): Promise<number> {
    const [{ count }] = await this.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(employeeLog)
      .where(isNull(employeeLog.deleted_at));
    return Number(count);
  }

  private async countProductLogs(): Promise<number> {
    const [{ count }] = await this.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(ProductLog)
      .where(isNull(ProductLog.deleted_at));
    return Number(count);
  }

  private async countServiceLogs(): Promise<number> {
    const [{ count }] = await this.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(serviceLog)
      .where(isNull(serviceLog.deleted_at));
    return Number(count);
  }

  private async countOrderLogs(): Promise<number> {
    const [{ count }] = await this.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(OrderLog)
      .where(isNull(OrderLog.deleted_at));
    return Number(count);
  }
}
