import { z } from 'zod';

export const NotificationEmployeeParams = z.object({
  employee_id: z.coerce.number().min(1),
});

export const MarkNotificationReadParams = z.object({
  notification_id: z.coerce.number().min(1),
  employee_id: z.coerce.number().min(1),
});

export type NotificationEmployeeParams = z.infer<
  typeof NotificationEmployeeParams
>;
export type MarkNotificationReadParams = z.infer<
  typeof MarkNotificationReadParams
>;
