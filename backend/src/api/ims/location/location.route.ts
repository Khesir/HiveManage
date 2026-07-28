import { Router } from 'express';
import { validateRequest } from '@/src/middlewares';
import { db } from '@/drizzle/pool';
import { LocationController } from './location.controller';
import { validateLocationID } from './location.middleware';
import { CreateLocation, UpdateLocation } from './location.model';
import { RequireRole } from '@/src/auth/rbac.middleware';
import { ROLE } from '@/src/auth/roles.constants';

const locationRoute = Router({ mergeParams: true });
const locationController = new LocationController(db);

locationRoute.get(
  '/',
  locationController.getAllLocation.bind(locationController),
);

locationRoute.get(
  '/:location_id',
  validateLocationID,
  locationController.getLocationById.bind(locationController),
);

// Creating/editing/deleting locations is Admin-only; Sales/Tech (allowed by
// the mount-level gate in inventory.route.ts) keep read-only access.
locationRoute.post(
  '/',
  [RequireRole(ROLE.ADMIN), validateRequest({ body: CreateLocation })],
  locationController.createLocation.bind(locationController),
);

locationRoute.put(
  '/:location_id',
  [
    RequireRole(ROLE.ADMIN),
    validateRequest({ body: UpdateLocation }),
    validateLocationID,
  ],
  locationController.updateLocation.bind(locationController),
);

locationRoute.delete(
  '/:location_id',
  [RequireRole(ROLE.ADMIN), validateLocationID],
  locationController.deleteLocation.bind(locationController),
);

export default locationRoute;
