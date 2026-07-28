import {z} from 'zod';

const assignedServiceServiceSchema = z.object({
	service_id: z.number().optional(),
	joborder_id: z.number().optional(),
	uuid: z.string().optional(),
	fee: z.number().optional(),
	service_status: z.string().optional(),
	total_cost_price: z.number().optional(),
	created_at: z.string().optional(),
});

export const assignedServiceSchema = z.object({
	assigned_employee_id: z.number().optional(),
	service_id: z.number().optional(),
	employee_id: z.number().optional(),
	is_leader: z.boolean().optional(),
	created_at: z.string().optional(),
	service: assignedServiceServiceSchema.optional(),
});

export type AssignedService = z.infer<typeof assignedServiceSchema>;
