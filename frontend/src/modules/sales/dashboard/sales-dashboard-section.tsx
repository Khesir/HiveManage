import {useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {Banknote, ShoppingCart, Users} from 'lucide-react';
import {PaginationResponse, request} from '@/api/axios';
import {Sales} from '@/components/validation/sales';
import {dateParser} from '@/lib/util/utils';
import {useEmployeeRoleDetailsStore} from '@/modules/authentication/hooks/use-sign-in-userdata';
import {DashboardCard} from '@/modules/ems/dashboard/dashboard-card';

const TODAY_RANGE = '1d';
const RECENT_SALES_LIMIT = 8;
const SALES_VIEW_PATH = '/sales/system/sales/list/view';

const salesStatusStyles: Record<string, string> = {
	Completed: 'bg-success-soft text-success',
	'Partially Completed': 'bg-warning-soft text-warning',
	Pending: 'bg-sunk text-ink-soft',
	Cancelled: 'bg-danger-soft text-danger',
};

export function SalesDashboardSection() {
	const navigate = useNavigate();
	const {user} = useEmployeeRoleDetailsStore();
	const employeeId = user?.employee.employee_id;
	const employeeName = user
		? `${user.employee.firstname} ${user.employee.lastname}`.trim()
		: '';

	const [salesToday, setSalesToday] = useState<number | null>(null);
	const [revenueToday, setRevenueToday] = useState<number | null>(null);
	const [customersServed, setCustomersServed] = useState<number | null>(null);
	const [recentSales, setRecentSales] = useState<Sales[]>([]);

	useEffect(() => {
		if (!employeeId) return;
		const fetchTodayStats = async () => {
			try {
				const res = await request<PaginationResponse<Sales>>(
					'GET',
					`/api/v1/sms/sales?handled_by=${employeeId}&status=Completed&range=${TODAY_RANGE}&no_pagination=true`,
				);
				setSalesToday(res.total_data);
				setRevenueToday(
					res.data.reduce((sum, sale) => sum + (sale.total_price ?? 0), 0),
				);
				setCustomersServed(
					new Set(
						res.data
							.map((sale) => sale.customer?.customer_id)
							.filter((id): id is number => Boolean(id)),
					).size,
				);
			} catch {
				setSalesToday(null);
				setRevenueToday(null);
				setCustomersServed(null);
			}
		};
		fetchTodayStats();
	}, [employeeId]);

	useEffect(() => {
		if (!employeeId) return;
		const fetchRecentSales = async () => {
			try {
				const res = await request<PaginationResponse<Sales>>(
					'GET',
					`/api/v1/sms/sales?handled_by=${employeeId}&limit=${RECENT_SALES_LIMIT}&sort=desc`,
				);
				setRecentSales(res.data);
			} catch {
				setRecentSales([]);
			}
		};
		fetchRecentSales();
	}, [employeeId]);

	return (
		<div className="flex flex-col gap-[18px]">
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				<DashboardCard
					label="Sales — completed"
					icon={ShoppingCart}
					duration="Today"
					value={salesToday === null ? '—' : `${salesToday}`}
					iconVariant="accent"
				/>
				<DashboardCard
					label="Customers served"
					icon={Users}
					duration="Today"
					value={customersServed === null ? '—' : `${customersServed}`}
					iconVariant="success"
				/>
				<DashboardCard
					label="Revenue"
					icon={Banknote}
					duration="Today"
					value={revenueToday === null ? '—' : `₱${revenueToday.toLocaleString()}`}
					dark
				/>
			</div>

			<div className="overflow-hidden rounded-2xl border border-line bg-paper">
				<div className="border-b border-line-soft px-5 py-4 text-[14.5px] font-extrabold text-ink">
					Recent sales by {employeeName}
				</div>
				<div className="grid grid-cols-[0.7fr_1.3fr_1fr_1fr_1fr] gap-3 border-b border-line bg-sunk px-5 py-3 text-[11px] font-extrabold tracking-wide text-ink-faint">
					<div>ID</div>
					<div>CUSTOMER</div>
					<div>STATUS</div>
					<div>TOTAL</div>
					<div>DATE</div>
				</div>
				{recentSales.length === 0 ? (
					<p className="px-5 py-4 text-sm text-ink-faint">No sales yet.</p>
				) : (
					recentSales.map((sale) => (
						<div
							key={sale.sales_id}
							onClick={() => navigate(`${SALES_VIEW_PATH}/${sale.sales_id}`)}
							className="grid cursor-pointer grid-cols-[0.7fr_1.3fr_1fr_1fr_1fr] items-center gap-3 border-b border-line-soft px-5 py-3.5 last:border-b-0 hover:bg-sunk"
						>
							<div className="text-[12.5px] font-bold text-ink-faint">
								#{sale.sales_id}
							</div>
							<div className="truncate text-[13px] font-medium text-ink-soft">
								{sale.customer
									? `${sale.customer.firstname} ${sale.customer.lastname}`
									: 'Walk-in'}
							</div>
							<div>
								<span
									className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
										salesStatusStyles[sale.status] ?? 'bg-sunk text-ink-soft'
									}`}
								>
									{sale.status}
								</span>
							</div>
							<div className="text-[13.5px] font-extrabold text-ink">
								₱{(sale.total_price ?? 0).toLocaleString()}
							</div>
							<div className="text-[12.5px] font-semibold text-ink-faint">
								{dateParser(sale.created_at ?? '')}
							</div>
						</div>
					))
				)}
			</div>
		</div>
	);
}
