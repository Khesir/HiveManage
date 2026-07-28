import {useEffect, useState} from 'react';
import {Banknote, BoxIcon, Coins, Scroll} from 'lucide-react';
import {DashboardCard} from './dashboard-card';
import {PaginationResponse, request} from '@/api/axios';
import {useEmployeeRoleDetailsStore} from '@/modules/authentication/hooks/use-sign-in-userdata';

// Backend-access boundary drives which stat cards render, not just design:
// /sms/joborder is Admin+Tech, /sms/sales and /ims/order are Admin-only
// (see backend/src/api/sales/sales.route.ts and ims/inventory.route.ts).
// Sales/Orders/Revenue aren't location-scoped because neither `sales` nor
// `order` carry a location_id in the schema (see Flagged section of this issue).
const TODAY_RANGE = '1d';

interface SalesRecord {
	total_price: number | null;
}

export function DashboardStats() {
	const {user} = useEmployeeRoleDetailsStore();
	const roleName = user?.role.name;

	const [pendingServices, setPendingServices] = useState<number | null>(null);
	const [completedSales, setCompletedSales] = useState<number | null>(null);
	const [incomingOrders, setIncomingOrders] = useState<number | null>(null);
	const [revenue, setRevenue] = useState<number | null>(null);

	useEffect(() => {
		if (roleName !== 'Admin' && roleName !== 'Tech') return;
		const fetchPendingServices = async () => {
			try {
				const res = await request<PaginationResponse<unknown>>(
					'GET',
					'/api/v1/sms/joborder?status=Pending&limit=1',
				);
				setPendingServices(res.total_data);
			} catch {
				setPendingServices(null);
			}
		};
		fetchPendingServices();
	}, [roleName]);

	useEffect(() => {
		if (roleName !== 'Admin') return;
		const fetchSales = async () => {
			try {
				const res = await request<PaginationResponse<SalesRecord>>(
					'GET',
					`/api/v1/sms/sales?status=Completed&range=${TODAY_RANGE}&no_pagination=true`,
				);
				setCompletedSales(res.total_data);
				setRevenue(
					res.data.reduce((sum, sale) => sum + (sale.total_price ?? 0), 0),
				);
			} catch {
				setCompletedSales(null);
				setRevenue(null);
			}
		};
		fetchSales();
	}, [roleName]);

	useEffect(() => {
		if (roleName !== 'Admin') return;
		const fetchOrders = async () => {
			try {
				const res = await request<PaginationResponse<unknown>>(
					'GET',
					'/api/v1/ims/order?status=Awaiting Arrival&limit=1',
				);
				setIncomingOrders(res.total_data);
			} catch {
				setIncomingOrders(null);
			}
		};
		fetchOrders();
	}, [roleName]);

	const cards = [
		roleName === 'Admin' || roleName === 'Tech'
			? {
					label: 'Service — pending',
					icon: Scroll,
					duration: 'Today',
					value: pendingServices === null ? '—' : `${pendingServices}`,
					iconVariant: 'accent' as const,
				}
			: null,
		roleName === 'Admin'
			? {
					label: 'Sale — completed',
					icon: Banknote,
					duration: 'Today',
					value: completedSales === null ? '—' : `${completedSales}`,
					iconVariant: 'success' as const,
				}
			: null,
		roleName === 'Admin'
			? {
					label: 'Order — incoming',
					icon: BoxIcon,
					duration: 'Today',
					value: incomingOrders === null ? '—' : `${incomingOrders}`,
					iconVariant: 'warning' as const,
				}
			: null,
		roleName === 'Admin'
			? {
					label: 'Revenue',
					icon: Coins,
					duration: 'Today',
					value: revenue === null ? '—' : `₱${revenue.toLocaleString()}`,
					dark: true,
				}
			: null,
	].filter((card): card is NonNullable<typeof card> => card !== null);

	if (cards.length === 0) {
		return null;
	}

	return (
		<div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
			{cards.map((card, index) => (
				<DashboardCard key={index} {...card} />
			))}
		</div>
	);
}
