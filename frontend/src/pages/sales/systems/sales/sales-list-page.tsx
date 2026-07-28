import {ContentLayout} from '@/components/appLayout/content-layout';

import {Breadcrumbs} from '@/components/ui/breadcrumbs';
import SalesListSection from '@/modules/sales/_sections/sales/sales-list';

const breadcrubItems = [
	{title: 'Dashboard', link: '/sales/dashboard'},
	{title: 'Systems', link: '/sales/overview'},
	{title: 'Sales', link: '/sales/list'},
];

export default function SalesListPage() {
	return (
		<ContentLayout
			title="HiveManage Management Systems"
			subtitle="Sales transactions and order history"
		>
			<Breadcrumbs items={breadcrubItems} />
			<SalesListSection />
		</ContentLayout>
	);
}
