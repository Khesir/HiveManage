import {useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {PaginationResponse, request} from '@/api/axios';
import {Joborder} from '@/components/validation/joborder';
import {dateParser} from '@/lib/util/utils';
import {useEmployeeRoleDetailsStore} from '@/modules/authentication/hooks/use-sign-in-userdata';

const RECENT_JOBORDERS_LIMIT = 8;
const SERVICE_VIEW_PATH = '/tech/system/services/view';
const joborderStatusStyles: Record<string, string> = {
	'In Progress': 'bg-brand-accent-soft text-brand-accent',
	Pending: 'bg-warning-soft text-warning',
	Completed: 'bg-success-soft text-success',
	'Turned Over': 'bg-sunk text-ink-soft',
	Cancelled: 'bg-danger-soft text-danger',
};

function joborderCost(joborder: Joborder): string {
	const total = (joborder.services ?? []).reduce(
		(sum, service) => sum + (service.total_cost_price ?? 0),
		0,
	);
	return `₱${total.toLocaleString()}`;
}

function joborderType(joborder: Joborder): string {
	const count = joborder.services?.length ?? 0;
	if (count === 0) return '—';
	return `${count} service${count === 1 ? '' : 's'}`;
}

export default function TechDashboardSection() {
	const navigate = useNavigate();
	const {user} = useEmployeeRoleDetailsStore();
	const employeeId = user?.employee.employee_id;
	const technicianName = user
		? `${user.employee.firstname} ${user.employee.lastname}`.trim()
		: '';

	const [totalJoborders, setTotalJoborders] = useState<number | null>(null);
	const [openCount, setOpenCount] = useState<number | null>(null);
	const [completedTodayCount, setCompletedTodayCount] = useState<number | null>(
		null,
	);
	const [joborders, setJoborders] = useState<Joborder[]>([]);

	useEffect(() => {
		if (!employeeId) return;
		const fetchTotal = async () => {
			try {
				const res = await request<PaginationResponse<unknown>>(
					'GET',
					`/api/v1/sms/joborder?assignee_id=${employeeId}&limit=1`,
				);
				setTotalJoborders(res.total_data);
			} catch {
				setTotalJoborders(null);
			}
		};
		fetchTotal();
	}, [employeeId]);

	useEffect(() => {
		if (!employeeId) return;
		const fetchOpen = async () => {
			try {
				const res = await request<PaginationResponse<unknown>>(
					'GET',
					`/api/v1/sms/joborder?assignee_id=${employeeId}&status=In Progress&limit=1`,
				);
				setOpenCount(res.total_data);
			} catch {
				setOpenCount(null);
			}
		};
		fetchOpen();
	}, [employeeId]);

	useEffect(() => {
		if (!employeeId) return;
		const fetchCompletedToday = async () => {
			try {
				const res = await request<PaginationResponse<unknown>>(
					'GET',
					`/api/v1/sms/joborder?assignee_id=${employeeId}&status=Completed&range=1d&limit=1`,
				);
				setCompletedTodayCount(res.total_data);
			} catch {
				setCompletedTodayCount(null);
			}
		};
		fetchCompletedToday();
	}, [employeeId]);

	useEffect(() => {
		if (!employeeId) return;
		const fetchJoborders = async () => {
			try {
				const res = await request<PaginationResponse<Joborder>>(
					'GET',
					`/api/v1/sms/joborder?assignee_id=${employeeId}&limit=${RECENT_JOBORDERS_LIMIT}&sort=desc`,
				);
				setJoborders(res.data);
			} catch {
				setJoborders([]);
			}
		};
		fetchJoborders();
	}, [employeeId]);

	return (
		<div className="flex flex-col gap-[18px]">
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				<div className="rounded-2xl border border-line bg-paper p-5">
					<div className="text-[12.5px] font-bold text-ink-faint">
						Assigned to me
					</div>
					<div className="mt-1.5 text-[28px] font-extrabold text-ink">
						{totalJoborders === null ? '—' : totalJoborders}
					</div>
				</div>
				<div className="rounded-2xl border border-line bg-paper p-5">
					<div className="text-[12.5px] font-bold text-ink-faint">
						Open / In progress
					</div>
					<div className="mt-1.5 text-[28px] font-extrabold text-warning">
						{openCount === null ? '—' : openCount}
					</div>
				</div>
				<div className="rounded-2xl border border-line bg-paper p-5">
					<div className="text-[12.5px] font-bold text-ink-faint">
						Completed
					</div>
					<div className="mt-1.5 text-[28px] font-extrabold text-success">
						{completedTodayCount === null ? '—' : completedTodayCount}
					</div>
				</div>
			</div>

			<div className="overflow-hidden rounded-2xl border border-line bg-paper">
				<div className="border-b border-line-soft px-5 py-4 text-[14.5px] font-extrabold text-ink">
					Job orders assigned to {technicianName}
				</div>
				<div className="grid grid-cols-[0.7fr_1fr_1.3fr_1fr_1fr] gap-3 border-b border-line bg-sunk px-5 py-3 text-[11px] font-extrabold tracking-wide text-ink-faint">
					<div>ID</div>
					<div>STATUS</div>
					<div>TYPE</div>
					<div>COST</div>
					<div>CREATED</div>
				</div>
				{joborders.length === 0 ? (
					<p className="px-5 py-4 text-sm text-ink-faint">No job orders yet.</p>
				) : (
					joborders.map((joborder) => (
						<div
							key={joborder.joborder_id}
							onClick={() =>
								navigate(`${SERVICE_VIEW_PATH}/${joborder.joborder_id}`)
							}
							className="grid cursor-pointer grid-cols-[0.7fr_1fr_1.3fr_1fr_1fr] items-center gap-3 border-b border-line-soft px-5 py-3.5 last:border-b-0 hover:bg-sunk"
						>
							<div className="text-[12.5px] font-bold text-ink-faint">
								#{joborder.joborder_id}
							</div>
							<div>
								<span
									className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
										joborderStatusStyles[joborder.status] ??
										'bg-sunk text-ink-soft'
									}`}
								>
									{joborder.status}
								</span>
							</div>
							<div className="text-[13px] font-medium text-ink-soft">
								{joborderType(joborder)}
							</div>
							<div className="text-[13.5px] font-extrabold text-ink">
								{joborderCost(joborder)}
							</div>
							<div className="text-[12.5px] font-semibold text-ink-faint">
								{dateParser(joborder.created_at ?? '')}
							</div>
						</div>
					))
				)}
			</div>
		</div>
	);
}
