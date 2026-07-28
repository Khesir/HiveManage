import {ContentLayout} from '@/components/appLayout/content-layout';
import {Breadcrumbs} from '@/components/ui/breadcrumbs';
import {ReportsSection} from '@/modules/reports/reports-section';

const breadcrumbItems = [
	{title: 'Dashboard', link: '/admin/dashboard'},
	{title: 'Reports', link: '/admin/reports'},
];

export default function ReportsPage() {
	return (
		<ContentLayout title="Reports" subtitle="Business performance reports and analytics">
			<Breadcrumbs items={breadcrumbItems} />
			<ReportsSection />
		</ContentLayout>
	);
}
