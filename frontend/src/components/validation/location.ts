import {z} from 'zod';

export const locationStatusEnum = z.enum(['Active', 'Inactive']);

export const locationSchema = z.object({
	location_id: z.number().optional(),
	name: z.string().min(1),
	address: z.string().min(1).optional(),
	status: locationStatusEnum.optional(),
	employeeCount: z.number().optional(),
	skuCount: z.number().optional(),
	created_at: z.string().optional(),
	last_updated: z.string().optional(),
	deleted_at: z.string().optional(),
});

export type LocationStatus = z.infer<typeof locationStatusEnum>;

export type Location = z.infer<typeof locationSchema>;
