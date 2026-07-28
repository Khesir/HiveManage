import { pgTable, serial, timestamp, varchar } from 'drizzle-orm/pg-core';

export const notification = pgTable('notification', {
  notification_id: serial('notification_id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  message: varchar('message', { length: 1000 }),
  type: varchar('type', { length: 255 }),
  created_at: timestamp('created_at').defaultNow(),
  last_updated: timestamp('last_updated')
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  deleted_at: timestamp('deleted_at'),
});
