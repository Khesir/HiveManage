import { db } from '@/drizzle/pool';
import { eq, and, isNull } from 'drizzle-orm';

import { location } from '@/drizzle/schema/ims';
import { NextFunction, Request, Response } from 'express';
import log from '@/lib/logger';

export async function validateStockLocationID(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const { location_id } = req.params;

  try {
    const existingLocation = await db
      .select()
      .from(location)
      .where(
        and(
          eq(location.location_id, Number(location_id)),
          isNull(location.deleted_at),
        ),
      );
    if (!existingLocation[0]) {
      return res.status(404).json({ message: 'Location not found' });
    }
    next();
  } catch (error) {
    log.error(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
}
