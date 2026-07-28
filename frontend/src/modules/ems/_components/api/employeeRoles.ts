import {PaginationResponse, request} from '@/api/axios';
import {EmployeeRolesWithDetails} from '../validation/employeeRoles';

export type UpdateEmployeeAccountPayload = {
	employee_email: string;
	employee_role_role_id: number;
	force_password_reset?: boolean;
};

// Persists the email/role change, then re-fetches the employeeRoles link by
// employee_id (same pattern as `UpdateEmployee` in api/employee.ts) so callers
// render what the backend actually saved rather than trusting the PUT response.
export async function UpdateEmployeeAccount(
	employee_roles_id: number,
	employee_id: number,
	data: UpdateEmployeeAccountPayload,
): Promise<EmployeeRolesWithDetails> {
	await request('PUT', `/api/v1/ems/employeeRoles/${employee_roles_id}`, data);

	const res = await request<PaginationResponse<EmployeeRolesWithDetails>>(
		'GET',
		`/api/v1/ems/employeeRoles?employee_id=${employee_id}`,
	);
	return res.data[0];
}
