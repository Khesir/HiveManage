import { z } from 'zod';

export const CreateServiceLineItem = z.object({
  service_type_id: z.number().min(1),
  quantity: z.number().min(1),
});

export const CreateService = z.object({
  service_type_id: z.number().min(1),
  joborder_id: z.number().min(1),
  uuid: z.string().min(1),
  fee: z.number().min(0),
  customer_id: z.number().optional(),
  service_status: z.enum(['Cancelled', 'Pending', 'In Progress', 'Completed']),
  total_cost_price: z.number().optional(),
  device_type: z.string().optional(),
  issue_description: z.string().optional(),
  line_items: z.array(CreateServiceLineItem).optional(),
  assigned: z.array(z.object({ employee_id: z.number() })).optional(),
  user_id: z.number().min(1),
});

export const UpdateService = z.object({
  service_type_id: z.number().min(1),
  joborder_id: z.number().min(1),
  uuid: z.string().min(1),
  fee: z.number().min(1),
  customer_id: z.number().optional(),
  service_status: z.enum(['Cancelled', 'Pending', 'In Progress', 'Completed']),
  total_price_cost: z.number().optional(),
  device_type: z.string().optional(),
  issue_description: z.string().optional(),
  line_items: z.array(CreateServiceLineItem).optional(),
});

export type CreateService = z.infer<typeof CreateService>;
export type UpdateService = z.infer<typeof UpdateService>;
