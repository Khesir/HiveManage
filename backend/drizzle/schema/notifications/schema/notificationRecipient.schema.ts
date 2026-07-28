import { integer, pgTable, serial, timestamp } from 'drizzle-orm/pg-core';
import { notification } from './notification.schema';
import { employee } from '../../ems/schema/employee.schema';

export const notificationRecipient = pgTable('notification_recipient', {
  notification_recipient_id: serial('notification_recipient_id').primaryKey(),
  notification_id: integer('notification_id').references(
    () => notification.notification_id,
  ),
  employee_id: integer('employee_id').references(() => employee.employee_id),
  read_at: timestamp('read_at'),
  created_at: timestamp('created_at').defaultNow(),
  last_updated: timestamp('last_updated')
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  deleted_at: timestamp('deleted_at'),
});
