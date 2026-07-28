import { PostgresJsDatabase } from 'drizzle-orm/postgres-js/driver';
import { eq, isNull, and, like } from 'drizzle-orm';
import { SchemaType } from '@/drizzle/schema/type';
import { supplier } from '@/drizzle/schema/ims';
import { CreateSupplier, UpdateSupplier } from './supplier.model';
import { StorageService } from '@/lib/storage.service';
import { employee } from '@/drizzle/schema/ems';
import { employeeLog } from '@/drizzle/schema/records/schema/employeeLog';

export class SupplierService {
  private db: PostgresJsDatabase<SchemaType>;
  private storageService: StorageService;

  constructor(db: PostgresJsDatabase<SchemaType>) {
    this.db = db;
    this.storageService = StorageService.getInstance();
  }

  async createSupplier(
    data: CreateSupplier,
    file: Express.Multer.File | undefined,
  ) {
    await this.db.transaction(async (tx) => {
      let filepath = undefined;
      if (file) {
        filepath = await this.storageService.uploadImage(file);
      }
      const [newSupplier] = await tx
        .insert(supplier)
        .values({
          ...data,
          profile_link: filepath,
        })
        .returning({ suppler_id: supplier.supplier_id });

      const empData = await tx
        .select()
        .from(employee)
        .where(eq(employee.employee_id, data.user));
      await tx.insert(employeeLog).values({
        employee_id: empData[0].employee_id,
        performed_by: empData[0].employee_id,
        action: `${empData[0].firstname} ${empData[0].lastname} created supplier ${newSupplier.suppler_id}`,
      });
    });
  }

  async getAllSupplier(
    profile: string | undefined,
    supplierName: string | undefined,
  ) {
    const conditions = [isNull(supplier.deleted_at)];

    if (profile) {
      conditions.push(eq(supplier.profile_link, profile));
    }

    if (supplierName) {
      conditions.push(like(supplier.name, `%${supplierName}%`));
    }

    const result = await this.db
      .select()
      .from(supplier)
      .where(and(...conditions));
    return result;
  }

  async getSupplierById(paramsId: number) {
    const result = await this.db
      .select()
      .from(supplier)
      .where(eq(supplier.supplier_id, paramsId));
    return result[0];
  }

  async updateSupplier(
    data: UpdateSupplier,
    paramsId: number,
    file: Express.Multer.File | undefined,
  ) {
    await this.db.transaction(async (tx) => {
      if (file) {
        const filepath = await this.storageService.uploadImage(file);
        await tx
          .update(supplier)
          .set({
            ...data,
            profile_link: filepath,
          })
          .where(eq(supplier.supplier_id, paramsId));
      } else {
        await tx
          .update(supplier)
          .set({
            ...data,
          })
          .where(eq(supplier.supplier_id, paramsId));
      }
      const empData = await tx
        .select()
        .from(employee)
        .where(eq(employee.employee_id, data.user));
      await tx.insert(employeeLog).values({
        employee_id: empData[0].employee_id,
        performed_by: empData[0].employee_id,
        action: `${empData[0].firstname} ${empData[0].lastname} update supplier ${paramsId}`,
      });
    });
  }

  async deleteSupplier(paramsId: number, user: number): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx
        .update(supplier)
        .set({ deleted_at: new Date(Date.now()) })
        .where(eq(supplier.supplier_id, paramsId));
      const empData = await tx
        .select()
        .from(employee)
        .where(eq(employee.employee_id, user));
      await tx.insert(employeeLog).values({
        employee_id: empData[0].employee_id,
        performed_by: empData[0].employee_id,
        action: `${empData[0].firstname} ${empData[0].lastname} update supplier ${paramsId}`,
      });
    });
  }
}
