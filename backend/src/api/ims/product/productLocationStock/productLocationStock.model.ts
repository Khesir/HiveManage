import { z } from 'zod';

export const UpdateProductLocationStock = z.object({
  total_quantity: z.number().optional(),
  sale_quantity: z.number().optional(),
  service_quantity: z.number().optional(),
  rent_quantity: z.number().optional(),
  damage_quantity: z.number().optional(),
  sold_quantity: z.number().optional(),
});

export type UpdateProductLocationStock = z.infer<
  typeof UpdateProductLocationStock
>;
