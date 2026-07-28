import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { NextFunction, Request, Response } from 'express';
import { HttpStatus } from '@/lib/HttpStatus';
import { SchemaType } from '@/drizzle/schema/type';
import { NotificationService } from './notification.service';

export class NotificationController {
  private notificationService: NotificationService;

  constructor(pool: PostgresJsDatabase<SchemaType>) {
    this.notificationService = new NotificationService(pool);
  }

  async getNotificationsForEmployee(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    const { employee_id } = req.params;

    try {
      const data = await this.notificationService.getNotificationsForEmployee(
        Number(employee_id),
      );
      res.status(HttpStatus.OK.code).json({
        status: 'Success',
        message: 'Data Retrieved Successfully',
        data,
      });
    } catch (error) {
      res
        .status(HttpStatus.INTERNAL_SERVER_ERROR.code)
        .json({ status: 'Error', message: 'Internal Server Error' });
      next(error);
    }
  }

  async markNotificationRead(req: Request, res: Response, next: NextFunction) {
    const { notification_id, employee_id } = req.params;

    try {
      await this.notificationService.markAsRead(
        Number(notification_id),
        Number(employee_id),
      );
      res.status(HttpStatus.OK.code).json({
        status: 'Success',
        message: 'Notification marked as read',
      });
    } catch (error) {
      res
        .status(HttpStatus.INTERNAL_SERVER_ERROR.code)
        .json({ status: 'Error', message: 'Internal Server Error' });
      next(error);
    }
  }
}
