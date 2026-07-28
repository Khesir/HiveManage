import { integer, pgTable, serial, timestamp } from 'drizzle-orm/pg-core';
import { employee } from './employee.schema';
import { location } from '@/drizzle/schema/ims/schema/location/location.schema';

export const employeeLocation = pgTable('employee_location', {
  employee_location_id: serial('employee_location_id').primaryKey(),
  employee_id: integer('employee_id')
    .notNull()
    .references(() => employee.employee_id),
  location_id: integer('location_id')
    .notNull()
    .references(() => location.location_id),

  created_at: timestamp('created_at').defaultNow(),
  deleted_at: timestamp('deleted_at'),
});
