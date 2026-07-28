import {Card} from '@/components/ui/card';
import {Badge} from '@/components/ui/badge';
import {Separator} from '@/components/ui/separator';
import {useEmployeeStore} from '../../_components/hooks/use-employee-story';
import {Button} from '@/components/ui/button';
import {Moon, Sun} from 'lucide-react';
import {EmployeInforTabs} from './info-card/employee-tabs';
import {useEffect, useState} from 'react';
import {useParams} from 'react-router-dom';
import {EmployeeRolesWithDetails} from '../../_components/validation/employeeRoles';
import {ApiRequest, PaginationResponse, request} from '@/api/axios';
import {EmployeeEditDialog} from './dialouge/employee-edit-dialog';
import {AssignedService} from '../../_components/validation/assignedService';
import {dateParser} from '@/lib/util/utils';

const assignedServiceStatusStyles: Record<string, string> = {
	'In Progress': 'bg-brand-accent-soft text-brand-accent',
	Pending: 'bg-warning-soft text-warning',
	Completed: 'bg-success-soft text-success',
	Cancelled: 'bg-danger-soft text-danger',
};

export function EmployeeInformationListCard() {
	const {selectedEmployee, setSelectedEmployee} = useEmployeeStore();
	const [loading, setLoading] = useState<boolean>(false);
	const [assignedServices, setAssignedServices] = useState<AssignedService[]>(
		[],
	);
	const {id} = useParams();
	useEffect(() => {
		const fetchData = async () => {
			try {
				setLoading(true);
				const empRoleData = await request<
					PaginationResponse<EmployeeRolesWithDetails>
				>('GET', `/api/v1/ems/employeeRoles?employee_id=${id}`);
				setSelectedEmployee(empRoleData.data[0]);
			} catch (error) {
				console.log(error);
			} finally {
				setLoading(false);
			}
		};
		fetchData();
	}, [id]);

	useEffect(() => {
		if (!selectedEmployee) return;
		const fetchAssignedServices = async () => {
			try {
				const res = await request<ApiRequest<AssignedService>>(
					'GET',
					`/api/v1/sms/assigned-employee?employee_id=${selectedEmployee.employee.employee_id}`,
				);
				setAssignedServices(Array.isArray(res.data) ? res.data : [res.data]);
			} catch (error) {
				console.log(error);
				setAssignedServices([]);
			}
		};
		fetchAssignedServices();
	}, [selectedEmployee?.employee.employee_id]);

	if (loading) {
		return <Card>Fetching data</Card>;
	}
	if (!selectedEmployee) {
		return <Card>Something went wrong, trying again</Card>;
	}
	return (
		<div className="flex gap-5 flex-col sm:flex-row">
			<div className="space-y-10 flex-1">
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-2">
						<h1 className="text-xl font-semibold">
							{selectedEmployee.employee.firstname}{' '}
							{selectedEmployee.employee.lastname}
						</h1>
						<Badge variant="secondary">{selectedEmployee.role.name}</Badge>
					</div>
					<EmployeeEditDialog
						employeeRole={selectedEmployee}
						onUpdated={(updated) => setSelectedEmployee(updated)}
					/>
				</div>
				<div className="flex gap-5 h-[300px]">
					<div className="max-h-full flex-1 ">
						<EmployeInforTabs selectedEmployee={selectedEmployee} />
					</div>

					<div className="relative w-[300px] h-full">
						<div className="overflow-hidden rounded-md h-[300px]">
							<img
								src={
									selectedEmployee?.employee.profile_link
										? selectedEmployee?.employee.profile_link
										: `https://api.dicebear.com/7.x/lorelei/svg?seed=${selectedEmployee?.employee.firstname}`
								}
								alt="Selected profile"
								className="object-cover w-full h-full"
							/>
						</div>
						<div className="absolute bottom-5 -right-2">
							{selectedEmployee.status === 'Online' ? (
								<Button className="w-[200px] bg-green-500 text-white justify-start flex hover:bg-green-400 items-center gap-2">
									<Sun className="h-5 w-5" /> Online
								</Button>
							) : (
								<Button className="w-[200px] bg-slate-500 text-white justify-start flex hover:bg-slate-400 items-center gap-2">
									<Moon className="h-5 w-5" /> Offline
								</Button>
							)}
						</div>
					</div>
				</div>

				<div className="space-y-3">
					<h1 className="text-xl font-semibold">Assigned Services</h1>
					<Separator />
					{assignedServices.length === 0 ? (
						<p className="text-sm text-muted-foreground py-4">
							No assigned services for this employee.
						</p>
					) : (
						<ul className="grid gap-3">
							{assignedServices.map((assigned) => (
								<li
									key={assigned.service_id}
									className="flex items-center justify-between rounded-md border border-line px-4 py-2.5"
								>
									<span className="text-sm font-medium">
										{assigned.service?.uuid ?? `Service #${assigned.service_id}`}
									</span>
									<span
										className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${
											assignedServiceStatusStyles[
												assigned.service?.service_status ?? ''
											] ?? 'bg-sunk text-ink-soft'
										}`}
									>
										{assigned.service?.service_status ?? 'N/A'}
									</span>
									<span className="text-sm text-muted-foreground">
										{dateParser(assigned.service?.created_at ?? '')}
									</span>
								</li>
							))}
						</ul>
					)}
				</div>
			</div>
			<div className="flex-0 w-full sm:w-[400px]">
				{/* <EmployeeRecentActivity selectedEmployee={selectedEmployee} /> */}
			</div>
		</div>
	);
}
