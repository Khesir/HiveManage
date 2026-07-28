import {ContentLayout} from '@/components/appLayout/content-layout';
import {Breadcrumbs} from '@/components/ui/breadcrumbs';
import {AuditLogSection} from '@/modules/auditlogs/audit-log-section';

const breadcrumbItems = [
	{title: 'Dashboard', link: '/admin/dashboard'},
	{title: 'Audit Logs', link: '/admin/audit-logs'},
];

export default function AuditLogsPage() {
	return (
		<ContentLayout title="Audit Logs" subtitle="System activity and change history">
			<Breadcrumbs items={breadcrumbItems} />
			<AuditLogSection />
		</ContentLayout>
	);
}
