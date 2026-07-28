import {ContentLayout} from '@/components/appLayout/content-layout';
import {Breadcrumbs} from '@/components/ui/breadcrumbs';
import {CreateSalesSection} from '@/modules/sales/_sections/sales/sales-create-section';

const breadcrubItems = [
	{title: 'Dashboard', link: 'sales/dashboard'},
	{title: 'Systems', link: 'sales/overview'},
	{title: 'Overview', link: 'sales/overview'},
	{title: 'Create Service', link: '#'},
];

export function CreateSalesPage() {
	return (
		<ContentLayout title="HiveManage Management Systems" subtitle="Create a new sale">
			<Breadcrumbs items={breadcrubItems} />
			<CreateSalesSection />
		</ContentLayout>
	);
}
