import { SchemaType } from '@/drizzle/schema/type';
import { and, eq, isNull } from 'drizzle-orm';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { productLocationStock } from '@/drizzle/schema/ims/schema/product/productLocationStock.schema';
import { product } from '@/drizzle/schema/ims';
import { UpdateProductLocationStock } from './productLocationStock.model';
import { NotificationService } from '@/src/api/notifications/notification/notification.service';
import { NOTIFICATION_TYPE } from '@/src/api/notifications/notification/notification.constants';

export class ProductLocationStockService {
  private db: PostgresJsDatabase<SchemaType>;
  private notificationService: NotificationService;

  constructor(db: PostgresJsDatabase<SchemaType>) {
    this.db = db;
    this.notificationService = new NotificationService(db);
  }

  async getStockByProduct(product_id: number, location_id?: number) {
    const conditions = [
      isNull(productLocationStock.deleted_at),
      eq(productLocationStock.product_id, product_id),
    ];
    if (location_id !== undefined) {
      conditions.push(eq(productLocationStock.location_id, location_id));
    }

    return this.db
      .select()
      .from(productLocationStock)
      .where(and(...conditions));
  }

  async upsertStock(
    product_id: number,
    location_id: number,
    data: UpdateProductLocationStock,
  ) {
    const [existing] = await this.db
      .select()
      .from(productLocationStock)
      .where(
        and(
          eq(productLocationStock.product_id, product_id),
          eq(productLocationStock.location_id, location_id),
          isNull(productLocationStock.deleted_at),
        ),
      );

    const previousTotal = existing?.total_quantity ?? 0;

    if (!existing) {
      await this.db
        .insert(productLocationStock)
        .values({ product_id, location_id, ...data });
    } else {
      await this.db
        .update(productLocationStock)
        .set(data)
        .where(
          eq(
            productLocationStock.product_location_stock_id,
            existing.product_location_stock_id,
          ),
        );
    }

    if (data.total_quantity !== undefined) {
      await this.notifyIfCrossedLowStockThreshold(
        product_id,
        previousTotal,
        data.total_quantity,
      );
    }
  }

  // Fires exactly one notification (fanned out to all Admins in a single
  // notification row) the moment a write causes total stock to cross at/below
  // the product's re_order_level, per issue 010.
  private async notifyIfCrossedLowStockThreshold(
    product_id: number,
    previousTotal: number,
    newTotal: number,
  ) {
    const [productRow] = await this.db
      .select({ name: product.name, re_order_level: product.re_order_level })
      .from(product)
      .where(eq(product.product_id, product_id));

    if (!productRow) {
      return;
    }

    const reorderLevel = productRow.re_order_level ?? 0;
    const crossedBelowThreshold =
      previousTotal > reorderLevel && newTotal <= reorderLevel;

    if (!crossedBelowThreshold) {
      return;
    }

    const adminEmployeeIds =
      await this.notificationService.getAdminEmployeeIds();
    await this.notificationService.createNotification(
      `Low stock: ${productRow.name}`,
      `${productRow.name} has reached or fallen below its reorder level (${reorderLevel}).`,
      NOTIFICATION_TYPE.LOW_STOCK,
      adminEmployeeIds,
    );
  }
}
