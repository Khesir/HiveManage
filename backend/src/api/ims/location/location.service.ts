import { location, productLocationStock } from '@/drizzle/schema/ims';
import { employee } from '@/drizzle/schema/ems';
import { SchemaType } from '@/drizzle/schema/type';
import { and, eq, gt, inArray, isNull, sql } from 'drizzle-orm';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { CreateLocation, UpdateLocation } from './location.model';

export class LocationService {
  private db: PostgresJsDatabase<SchemaType>;

  constructor(db: PostgresJsDatabase<SchemaType>) {
    this.db = db;
  }

  async createLocation(data: CreateLocation) {
    await this.db.insert(location).values(data);
  }

  async getAllLocation(
    limit: number,
    offset: number,
    no_pagination: boolean,
    // 'all' (Admin) skips the filter entirely; an array (Sales/Tech) scopes
    // results to the caller's assigned locations only.
    allowedLocationIds: number[] | 'all' = 'all',
  ) {
    if (allowedLocationIds !== 'all' && allowedLocationIds.length === 0) {
      return { result: [], totalData: 0 };
    }

    const conditions = [isNull(location.deleted_at)];
    if (allowedLocationIds !== 'all') {
      conditions.push(inArray(location.location_id, allowedLocationIds));
    }

    const totalCountQuery = await this.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(location)
      .where(and(...conditions));
    const totalData = totalCountQuery[0].count;
    const query = this.db
      .select()
      .from(location)
      .where(and(...conditions));

    if (!no_pagination) {
      query.limit(limit).offset(offset);
    }
    const result = await query;
    const withStats = await Promise.all(
      result.map(async (loc) => ({
        ...loc,
        ...(await this.getLocationStats(loc.location_id)),
      })),
    );

    return { result: withStats, totalData };
  }

  async getLocationById(paramsId: number) {
    const result = await this.db
      .select()
      .from(location)
      .where(eq(location.location_id, paramsId));
    if (!result[0]) {
      return result[0];
    }
    return { ...result[0], ...(await this.getLocationStats(paramsId)) };
  }

  async getLocationStats(locationId: number) {
    const [employeeCountQuery, skuCountQuery] = await Promise.all([
      this.db
        .select({ count: sql<number>`COUNT(*)` })
        .from(employee)
        .where(
          and(
            eq(employee.location_id, locationId),
            isNull(employee.deleted_at),
          ),
        ),
      this.db
        .select({
          count: sql<number>`COUNT(DISTINCT ${productLocationStock.product_id})`,
        })
        .from(productLocationStock)
        .where(
          and(
            eq(productLocationStock.location_id, locationId),
            isNull(productLocationStock.deleted_at),
            gt(productLocationStock.total_quantity, 0),
          ),
        ),
    ]);

    return {
      employeeCount: Number(employeeCountQuery[0]?.count ?? 0),
      skuCount: Number(skuCountQuery[0]?.count ?? 0),
    };
  }

  async updateLocation(data: UpdateLocation, paramsId: number) {
    await this.db
      .update(location)
      .set(data)
      .where(eq(location.location_id, paramsId));
  }

  async deleteLocation(paramsId: number): Promise<void> {
    await this.db
      .update(location)
      .set({ deleted_at: new Date(Date.now()) })
      .where(eq(location.location_id, paramsId));
  }
}
