import { z } from 'zod';

export const LocationStatus = z.enum(['Active', 'Inactive']);

export const CreateLocation = z.object({
  name: z.string().min(1),
  address: z.string().min(1).optional(),
  status: LocationStatus.optional(),
});

export const UpdateLocation = z.object({
  name: z.string().min(1),
  address: z.string().min(1).optional(),
  status: LocationStatus.optional(),
});

export type CreateLocation = z.infer<typeof CreateLocation>;
export type UpdateLocation = z.infer<typeof UpdateLocation>;
