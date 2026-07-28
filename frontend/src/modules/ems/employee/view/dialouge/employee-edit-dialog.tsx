import {useEffect, useState} from 'react';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {z} from 'zod';
import {toast} from 'sonner';
import {Pencil} from 'lucide-react';
import {AxiosError} from 'axios';

import {Button} from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogFooter,
	DialogTrigger,
} from '@/components/ui/dialog';
import {
	Form,
	FormField,
	FormItem,
	FormLabel,
	FormControl,
	FormMessage,
} from '@/components/ui/form';
import {Input} from '@/components/ui/input';
import {Switch} from '@/components/ui/switch';
import {cn} from '@/lib/util/utils';

import {ApiRequest, request} from '@/api/axios';
import {Role} from '@/modules/ems/_components/validation/role';
import {EmployeeRolesWithDetails} from '@/modules/ems/_components/validation/employeeRoles';
import {UpdateEmployeeAccount} from '@/modules/ems/_components/api/employeeRoles';

const editEmployeeAccountSchema = z.object({
	employee_email: z.string().min(1, 'Email is required').email('Invalid email'),
	employee_role_role_id: z
		.number({invalid_type_error: 'Role is required'})
		.min(1, 'Role is required'),
	force_password_reset: z.boolean(),
});

type EditEmployeeAccountSchema = z.infer<typeof editEmployeeAccountSchema>;

interface Props {
	employeeRole: EmployeeRolesWithDetails;
	onUpdated: (updated: EmployeeRolesWithDetails) => void;
}

// Modal-only edit flow (no dedicated edit page): opens from a table row/detail
// panel, lets an Admin change an employee account's email and Role, and calls
// the real `updateEmployeeAccount` endpoint. On save it re-fetches the record
// from the backend (see UpdateEmployeeAccount) rather than trusting the PUT
// response, so the modal only reports success once the change is confirmed
// persisted.
export function EmployeeEditDialog({employeeRole, onUpdated}: Props) {
	const [open, setOpen] = useState(false);
	const [roles, setRoles] = useState<Role[]>([]);
	const [loadingRoles, setLoadingRoles] = useState(false);
	const [submitting, setSubmitting] = useState(false);

	const form = useForm<EditEmployeeAccountSchema>({
		resolver: zodResolver(editEmployeeAccountSchema),
		defaultValues: {
			employee_email: employeeRole.employee.email ?? '',
			employee_role_role_id: employeeRole.role.role_id,
			force_password_reset: false,
		},
	});

	useEffect(() => {
		if (!open) return;

		form.reset({
			employee_email: employeeRole.employee.email ?? '',
			employee_role_role_id: employeeRole.role.role_id,
			force_password_reset: false,
		});

		const fetchRoles = async () => {
			setLoadingRoles(true);
			try {
				const res = await request<ApiRequest<Role>>('GET', '/api/v1/ems/roles');
				setRoles(Array.isArray(res.data) ? res.data : [res.data]);
			} catch (error) {
				console.error('Error fetching roles:', error);
				toast.error('Failed to load roles');
			} finally {
				setLoadingRoles(false);
			}
		};
		fetchRoles();
	}, [open, employeeRole]);

	const onSubmit = async (data: EditEmployeeAccountSchema) => {
		setSubmitting(true);
		try {
			const updated = await UpdateEmployeeAccount(
				employeeRole.employee_roles_id,
				employeeRole.employee.employee_id,
				data,
			);
			toast.success('Employee account updated');
			onUpdated(updated);
			setOpen(false);
		} catch (error) {
			console.error('Error updating employee account:', error);
			toast.error((error as AxiosError).response?.data as string);
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button
					size="sm"
					variant="outline"
					className="h-8 gap-1 border-line text-ink hover:bg-sunk"
					onClick={(event) => event.stopPropagation()}
				>
					<Pencil className="h-3.5 w-3.5" />
					<span>Edit</span>
				</Button>
			</DialogTrigger>
			<DialogContent
				className="sm:max-w-[440px] rounded-[18px] border-line bg-paper p-0 gap-0 overflow-hidden"
				onClick={(event) => event.stopPropagation()}
			>
				<DialogHeader className="px-6 py-5 border-b border-line-soft">
					<DialogTitle className="text-base font-extrabold text-ink">
						Edit Employee Account
					</DialogTitle>
				</DialogHeader>
				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)}>
						<div className="flex flex-col gap-4 px-6 py-[22px]">
							<FormField
								control={form.control}
								name="employee_email"
								render={({field}) => (
									<FormItem>
										<FormLabel className="text-xs font-bold text-ink-soft">
											Email
										</FormLabel>
										<FormControl>
											<Input
												type="email"
												placeholder="employee@example.com"
												className="border-line bg-sunk text-ink"
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name="employee_role_role_id"
								render={({field}) => (
									<FormItem>
										<FormLabel className="text-xs font-bold text-ink-soft">
											Role
										</FormLabel>
										<div className="flex flex-wrap gap-2">
											{roles.map((role) => {
												const isActive = field.value === role.role_id;
												return (
													<button
														type="button"
														key={role.role_id}
														disabled={loadingRoles}
														onClick={() => field.onChange(role.role_id)}
														className={cn(
															'rounded-[20px] border px-3.5 py-1.5 text-[12.5px] font-bold',
															isActive
																? 'border-brand-accent bg-brand-accent-soft text-brand-accent'
																: 'border-line bg-paper text-ink-soft',
														)}
													>
														{role.name}
													</button>
												);
											})}
										</div>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name="force_password_reset"
								render={({field}) => (
									<FormItem className="flex flex-row items-center justify-between pt-2 border-t border-line-soft">
										<div>
											<FormLabel className="text-[12.5px] font-bold text-ink">
												Force password reset
											</FormLabel>
											<p className="text-[11.5px] text-ink-faint mt-px">
												Require a new password on next sign-in
											</p>
										</div>
										<FormControl>
											<Switch
												checked={field.value}
												onCheckedChange={field.onChange}
											/>
										</FormControl>
									</FormItem>
								)}
							/>
						</div>
						<DialogFooter className="px-6 py-4 border-t border-line-soft flex-row justify-end gap-2.5">
							<Button
								type="button"
								variant="outline"
								className="rounded-[10px] border-line text-ink-soft hover:bg-sunk"
								onClick={() => setOpen(false)}
							>
								Cancel
							</Button>
							<Button
								type="submit"
								disabled={submitting}
								className="rounded-[10px] bg-ink text-paper hover:bg-ink/90"
							>
								{submitting ? 'Saving...' : 'Save Changes'}
							</Button>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
}
