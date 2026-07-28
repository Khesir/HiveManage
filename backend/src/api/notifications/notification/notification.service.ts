import { and, eq, isNull } from 'drizzle-orm';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { SchemaType } from '@/drizzle/schema/type';
import {
  notification,
  notificationRecipient,
} from '@/drizzle/schema/notifications';
import { employeeRoles, roles } from '@/drizzle/schema/ems';
import { ROLE } from '@/src/auth/roles.constants';

export class NotificationService {
  private db: PostgresJsDatabase<SchemaType>;

  constructor(db: PostgresJsDatabase<SchemaType>) {
    this.db = db;
  }

  async createNotification(
    title: string,
    message: string | undefined,
    type: string,
    recipientEmployeeIds: number[],
  ) {
    if (recipientEmployeeIds.length === 0) {
      return;
    }

    return this.db.transaction(async (tx) => {
      const [newNotification] = await tx
        .insert(notification)
        .values({ title, message, type })
        .returning({ notification_id: notification.notification_id });

      await tx.insert(notificationRecipient).values(
        recipientEmployeeIds.map((employee_id) => ({
          notification_id: newNotification.notification_id,
          employee_id,
        })),
      );

      return newNotification;
    });
  }

  async getAdminEmployeeIds(): Promise<number[]> {
    const result = await this.db
      .select({ employee_id: employeeRoles.employee_id })
      .from(employeeRoles)
      .innerJoin(roles, eq(roles.role_id, employeeRoles.role_id))
      .where(and(eq(roles.name, ROLE.ADMIN), isNull(employeeRoles.deleted_at)));

    return result
      .map((row) => row.employee_id)
      .filter((id): id is number => id !== null);
  }

  async getNotificationsForEmployee(employee_id: number) {
    const result = await this.db
      .select()
      .from(notificationRecipient)
      .innerJoin(
        notification,
        eq(notification.notification_id, notificationRecipient.notification_id),
      )
      .where(
        and(
          eq(notificationRecipient.employee_id, employee_id),
          isNull(notificationRecipient.deleted_at),
          isNull(notification.deleted_at),
        ),
      );

    return result.map((row) => ({
      ...row.notification,
      notification_recipient_id:
        row.notification_recipient.notification_recipient_id,
      is_read: row.notification_recipient.read_at !== null,
      read_at: row.notification_recipient.read_at,
    }));
  }

  async markAsRead(notification_id: number, employee_id: number) {
    await this.db
      .update(notificationRecipient)
      .set({ read_at: new Date() })
      .where(
        and(
          eq(notificationRecipient.notification_id, notification_id),
          eq(notificationRecipient.employee_id, employee_id),
          isNull(notificationRecipient.deleted_at),
        ),
      );
  }
}
