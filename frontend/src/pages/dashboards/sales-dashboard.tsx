import {ContentLayout} from '@/components/appLayout/content-layout';

import {Breadcrumbs} from '@/components/ui/breadcrumbs';
import {Heading} from '@/components/ui/heading';
import {SalesDashboardSection} from '@/modules/sales/dashboard/sales-dashboard-section';

const breadcrubItems = [{title: 'Dashboard', link: '/sales/dashboard'}];

export default function SalesDashboardPage() {
	return (
		<ContentLayout
			title="HiveManage Management Systems"
			subtitle="Sales performance overview"
		>
			<Breadcrumbs items={breadcrubItems} />
			<Heading
				title="Dashboard"
				description="Your sales activity at a glance."
			/>
			<SalesDashboardSection />
		</ContentLayout>
	);
}
