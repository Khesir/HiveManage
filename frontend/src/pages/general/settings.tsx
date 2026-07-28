import {ContentLayout} from '@/components/appLayout/content-layout';
import {Breadcrumbs} from '@/components/ui/breadcrumbs';
import {SettingsSection} from '@/modules/settings/settings-section';
import {useEmployeeRoleDetailsStore} from '@/modules/authentication/hooks/use-sign-in-userdata';

const DASHBOARD_LINK_BY_ROLE: Record<string, string> = {
	Admin: '/admin/dashboard',
	Sales: '/sales/dashboard',
	Tech: '/tech/dashboard',
};

export default function Settings() {
	const {user} = useEmployeeRoleDetailsStore();
	const dashboardLink = DASHBOARD_LINK_BY_ROLE[user?.role.name ?? ''] ?? '/';

	const breadcrumbItems = [
		{title: 'Dashboard', link: dashboardLink},
		{title: 'Settings', link: '#'},
	];

	return (
		<ContentLayout
			title="Settings"
			subtitle="App preferences and account settings"
		>
			<Breadcrumbs items={breadcrumbItems} />
			<SettingsSection />
		</ContentLayout>
	);
}
