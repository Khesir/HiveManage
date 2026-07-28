import {ContentLayout} from '@/components/appLayout/content-layout';

import {Breadcrumbs} from '@/components/ui/breadcrumbs';
import CreateCustomerSection from '@/modules/customer/_section/customer-create';

const breadcrubItems = [
	{title: 'Dashboard', link: 'sales/dashboard'},
	{title: 'Systems', link: 'sales/overview'},
	{title: 'Overview', link: 'sales/overview'},
	{title: 'Customer', link: 'sales/customer'},
	{title: 'Create', link: '#'},
];

export default function CustomerCreatePage() {
	return (
		<ContentLayout title="HiveManage Management Systems" subtitle="Add a new customer">
			<Breadcrumbs items={breadcrubItems} />
			<CreateCustomerSection />
		</ContentLayout>
	);
}
