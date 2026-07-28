import {ContentLayout} from '@/components/appLayout/content-layout';
import {Breadcrumbs} from '@/components/ui/breadcrumbs';
import TechDashboardSection from '@/modules/ems/dashboard/tech-dashboard-section';

const breadcrubItems = [{title: 'Dashboard', link: 'tech/dashboard'}];

export default function TechDashboardPage() {
	return (
		<ContentLayout
			title={'HiveManage Management Systems'}
			subtitle="Technician overview and assigned tasks"
		>
			<Breadcrumbs items={breadcrubItems} />
			<TechDashboardSection />
		</ContentLayout>
	);
}
