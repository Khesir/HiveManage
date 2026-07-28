import {DashboardStats} from '../dashboard/dashboard-stats';
import {OrderActivityFeed} from '../dashboard/order-activity-feed';
import {ProductActivityFeed} from '../dashboard/product-activity-feed';
import {LowStockBanner} from '@/modules/inventory/products/low-stock-banner';
import {useEmployeeRoleDetailsStore} from '@/modules/authentication/hooks/use-sign-in-userdata';

const PRODUCTS_LIST_PATH = '/admin/system/inventory/products';

// Low-stock banner and the Order/Product Activity feeds all read from
// Admin-only backend endpoints (/ims/product, /ims/orderlogs,
// /logs/productlogs — see backend/src/api/ims/inventory.route.ts and
// records/logs.route.ts). Tech shares this same page (see App.tsx) but only
// has backend access to /sms/joborder, so it only sees the Services stat
// card; DashboardStats itself already gates which cards it fetches per role.
export default function DashboardSection() {
	const {user} = useEmployeeRoleDetailsStore();
	const isAdmin = user?.role.name === 'Admin';

	return (
		<div className="flex flex-col gap-[22px]">
			{isAdmin && (
				<LowStockBanner linkTo={`${PRODUCTS_LIST_PATH}?low_stock=true`} />
			)}
			<DashboardStats />
			{isAdmin && (
				<div className="grid grid-cols-1 gap-[18px] lg:grid-cols-2">
					<OrderActivityFeed />
					<ProductActivityFeed />
				</div>
			)}
		</div>
	);
}
