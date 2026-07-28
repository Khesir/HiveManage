import {ContentLayout} from '@/components/appLayout/content-layout';
import {Breadcrumbs} from '@/components/ui/breadcrumbs';
import OrderSection from '@/modules/inventory/_section/order/order-section';

const breadcrubItems = [
	{title: 'Dashboard', link: 'admin/dashboard'},
	{title: 'Systems', link: 'admin/inventory/products'},
	{title: 'Inventory', link: 'admin/inventory/products'},
	{title: 'Orders', link: 'admin/inventory/products/orders'},
];

export default function OrderPage() {
	return (
		<ContentLayout
			title={'HiveManage Management Systems'}
			subtitle="Purchase orders and supplier deliveries"
		>
			<Breadcrumbs items={breadcrubItems} />
			<OrderSection />
		</ContentLayout>
	);
}
