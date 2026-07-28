import { eq, and, isNull } from 'drizzle-orm';
import { NextFunction, Request, Response } from 'express';

import log from '@/lib/logger';
import { db } from '@/drizzle/pool';
import { location } from '@/drizzle/schema/ims/schema/location/location.schema';

// There's a globally used
// middleware like error handling and schema validation

export async function validateLocationID(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const { location_id } = req.params;

  try {
    const Location = await db
      .select()
      .from(location)
      .where(
        and(
          eq(location.location_id, Number(location_id)),
          isNull(location.deleted_at),
        ),
      );
    if (!Location[0]) {
      return res.status(404).json({ message: 'Location not found' });
    }
    next();
  } catch (error) {
    log.error(error);
    res.status(500).json({ message: 'Internal Server Error ' });
  }
}
