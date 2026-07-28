import {
  and,
  eq,
  isNull,
  sql,
  desc,
  asc,
  like,
  or,
  inArray,
} from 'drizzle-orm';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { CreateCustomer, UpdateCustomer } from './customer.model';
import { customer } from '@/drizzle/schema/customer';
import { SchemaType } from '@/drizzle/schema/type';
import { employee } from '@/drizzle/schema/ems';
import { employeeLog } from '@/drizzle/schema/records/schema/employeeLog';
import { sales } from '@/drizzle/schema/sales';
import { payment } from '@/drizzle/schema/payment';
import { joborder } from '@/drizzle/schema/services/schema/service/joborder.schema';
import { service } from '@/drizzle/schema/services';
import { rentDetails } from '@/drizzle/schema/services/schema/service/services/rentDetails.schema';

export class CustomerService {
  private db: PostgresJsDatabase<SchemaType>;

  constructor(db: PostgresJsDatabase<SchemaType>) {
    this.db = db;
  }

  async createCustomer(data: CreateCustomer) {
    await this.db.transaction(async (tx) => {
      const [newCustomer] = await tx
        .insert(customer)
        .values(data)
        .returning({ customer_id: customer.customer_id });

      const empData = await tx
        .select()
        .from(employee)
        .where(eq(employee.employee_id, data.user));
      await tx.insert(employeeLog).values({
        employee_id: empData[0].employee_id,
        performed_by: empData[0].employee_id,
        action: `${empData[0].firstname} ${empData[0].lastname} added customer ${newCustomer.customer_id}`,
      });
    });
  }

  async getAllCustomer(
    email: string | undefined,
    sort: string,
    limit: number,
    offset: number,
    fullname: string | undefined,
  ) {
    const conditions = [isNull(customer.deleted_at)];

    if (email) {
      conditions.push(eq(customer.email, email));
    }

    if (fullname) {
      const likeFullname = `%${fullname}%`; // Partial match
      const nameConditions = or(
        like(customer.firstname, likeFullname),
        like(customer.middlename, likeFullname),
        like(customer.lastname, likeFullname),
      );
      if (nameConditions) {
        conditions.push(nameConditions);
      }
    }

    const totalCountQuery = await this.db
      .select({
        count: sql<number>`COUNT(*)`,
      })
      .from(customer)
      .where(and(...conditions));

    const totalData = totalCountQuery[0].count;

    const result = await this.db
      .select()
      .from(customer)
      .where(and(...conditions))
      .orderBy(
        sort === 'asc' ? asc(customer.created_at) : desc(customer.created_at),
      )
      .limit(limit)
      .offset(offset);

    return {
      totalData,
      result,
    };
  }

  async getCustomerById(paramsId: number) {
    const result = await this.db
      .select()
      .from(customer)
      .where(eq(customer.customer_id, paramsId));
    return result[0];
  }

  async updateCustomer(data: UpdateCustomer, paramsId: number) {
    await this.db.transaction(async (tx) => {
      await tx
        .update(customer)
        .set({ ...data, contact_phone: data.contact_phone?.toString() })
        .where(eq(customer.customer_id, paramsId));
      const empData = await tx
        .select()
        .from(employee)
        .where(eq(employee.employee_id, data.user));
      await tx.insert(employeeLog).values({
        employee_id: empData[0].employee_id,
        performed_by: empData[0].employee_id,
        action: `${empData[0].firstname} ${empData[0].lastname} added customer ${paramsId}`,
      });
    });
  }

  async deleteCustomer(customerId: number): Promise<void> {
    await this.db
      .update(customer)
      .set({ deleted_at: new Date(Date.now()) })
      .where(eq(customer.customer_id, customerId));
  }

  async getCustomerSummary(customerId: number) {
    const [{ count: processedTransactions }] = await this.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(sales)
      .where(
        and(eq(sales.customer_id, customerId), isNull(sales.deleted_at)),
      );

    const activePayments = await this.getActivePaymentCount(customerId);

    const [{ count: activeServiceCount }] = await this.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(service)
      .innerJoin(joborder, eq(joborder.joborder_id, service.joborder_id))
      .where(
        and(
          eq(joborder.customer_id, customerId),
          isNull(service.deleted_at),
          isNull(joborder.deleted_at),
          inArray(service.service_status, ['Pending', 'In Progress']),
        ),
      );

    const [{ count: borrowedItemCount }] = await this.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(rentDetails)
      .innerJoin(service, eq(service.service_id, rentDetails.service_id))
      .innerJoin(joborder, eq(joborder.joborder_id, service.joborder_id))
      .where(
        and(
          eq(joborder.customer_id, customerId),
          isNull(rentDetails.deleted_at),
          or(eq(rentDetails.returned, false), isNull(rentDetails.returned)),
        ),
      );

    return {
      processed_transactions: Number(processedTransactions),
      active_payments: activePayments,
      has_service: Number(activeServiceCount) > 0,
      has_borrowed_item: Number(borrowedItemCount) > 0,
    };
  }

  private async getActivePaymentCount(customerId: number): Promise<number> {
    const salesPayments = await this.db
      .select({ payment_id: sales.payment_id })
      .from(sales)
      .where(
        and(eq(sales.customer_id, customerId), isNull(sales.deleted_at)),
      );

    const joborderPayments = await this.db
      .select({ payment_id: joborder.payment_id })
      .from(joborder)
      .where(
        and(
          eq(joborder.customer_id, customerId),
          isNull(joborder.deleted_at),
        ),
      );

    const paymentIds = [...salesPayments, ...joborderPayments]
      .map((row) => row.payment_id)
      .filter((id): id is number => id !== null);

    if (paymentIds.length === 0) {
      return 0;
    }

    const [{ count }] = await this.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(payment)
      .where(
        and(
          inArray(payment.payment_id, paymentIds),
          isNull(payment.deleted_at),
          eq(payment.is_refund, false),
          sql`${payment.paid_amount} < ${payment.amount}`,
        ),
      );

    return Number(count);
  }
}
