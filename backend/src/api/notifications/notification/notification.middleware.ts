import { db } from '@/drizzle/pool';
import { eq, and, isNull } from 'drizzle-orm';

import { notification } from '@/drizzle/schema/notifications';
import { NextFunction, Request, Response } from 'express';
import log from '@/lib/logger';

export async function validateNotificationExists(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const { notification_id } = req.params;

  try {
    const [existingNotification] = await db
      .select()
      .from(notification)
      .where(
        and(
          eq(notification.notification_id, Number(notification_id)),
          isNull(notification.deleted_at),
        ),
      );
    if (!existingNotification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    next();
  } catch (error) {
    log.error(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
}
