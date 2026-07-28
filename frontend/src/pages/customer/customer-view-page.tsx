import {ContentLayout} from '@/components/appLayout/content-layout';

import {Breadcrumbs} from '@/components/ui/breadcrumbs';
import CustomerViewSection from '@/modules/customer/_section/customer-view';

const breadcrubItems = [
	{title: 'Dashboard', link: 'sales/dashboard'},
	{title: 'Systems', link: 'sales/overview'},
	{title: 'Overview', link: 'sales/overview'},
	{title: 'Customer', link: 'sales/customer'},
	{title: 'View', link: '#'},
];

export default function CustomerViewPage() {
	return (
		<ContentLayout
			title="HiveManage Management Systems"
			subtitle="Customer details and purchase history"
		>
			<Breadcrumbs items={breadcrubItems} />
			<CustomerViewSection />
		</ContentLayout>
	);
}
