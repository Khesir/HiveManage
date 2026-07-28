import { integer, pgTable, real, serial, timestamp, varchar } from 'drizzle-orm/pg-core';
import { service } from './service.schema';
import { service_Type } from './serviceType.schema';

export const serviceLineItem = pgTable('service_line_item', {
  service_line_item_id: serial('service_line_item_id').primaryKey(),
  service_id: integer('service_id').references(() => service.service_id),
  service_type_id: integer('service_type_id').references(
    () => service_Type.service_type_id,
  ),
  name: varchar('name'),
  unit_price: real('unit_price'),
  quantity: integer('quantity').notNull(),
  line_total: real('line_total'),
  created_at: timestamp('created_at').defaultNow(),
  last_updated: timestamp('last_updated')
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  deleted_at: timestamp('deleted_at'),
});
