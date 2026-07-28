import { Router } from 'express';
import { validateRequest } from '@/src/middlewares';
import { db } from '@/drizzle/pool';
import { NotificationController } from './notification.controller';
import { validateNotificationExists } from './notification.middleware';
import {
  NotificationEmployeeParams,
  MarkNotificationReadParams,
} from './notification.model';

const notificationRoute = Router({ mergeParams: true });
const notificationController = new NotificationController(db);

notificationRoute.get(
  '/employee/:employee_id',
  [validateRequest({ params: NotificationEmployeeParams })],
  notificationController.getNotificationsForEmployee.bind(
    notificationController,
  ),
);

notificationRoute.patch(
  '/:notification_id/employee/:employee_id/read',
  [
    validateRequest({ params: MarkNotificationReadParams }),
    validateNotificationExists,
  ],
  notificationController.markNotificationRead.bind(notificationController),
);

export default notificationRoute;
