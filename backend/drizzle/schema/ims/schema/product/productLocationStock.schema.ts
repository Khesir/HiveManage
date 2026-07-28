import { integer, pgTable, serial, timestamp } from 'drizzle-orm/pg-core';
import { product } from './product.schema';
import { location } from '../location/location.schema';

export const productLocationStock = pgTable('product_location_stock', {
  product_location_stock_id: serial('product_location_stock_id').primaryKey(),
  product_id: integer('product_id').references(() => product.product_id),
  location_id: integer('location_id').references(() => location.location_id),

  total_quantity: integer('total_quantity').default(0).notNull(),
  sale_quantity: integer('sale_quantity').default(0),
  service_quantity: integer('service_quantity').default(0),
  rent_quantity: integer('rent_quantity').default(0),
  damage_quantity: integer('damage_quantity').default(0),
  sold_quantity: integer('sold_quantity').default(0),

  created_at: timestamp('created_at').defaultNow(),
  last_updated: timestamp('last_updated')
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  deleted_at: timestamp('deleted_at'),
});
