import {ContentLayout} from '@/components/appLayout/content-layout';
import {Breadcrumbs} from '@/components/ui/breadcrumbs';
import PaymentListSection from '@/modules/payment/_section/payment-section-list';

const breadcrubItems = [
	{title: 'Dashboard', link: '/sales/dashboard'},
	{title: 'Systems', link: '/sales/overview'},
	{title: 'Payment', link: '/sales/payment'},
];

export default function PaymentListPage() {
	return (
		<ContentLayout
			title="HiveManage Management Systems"
			subtitle="Payment records and transaction history"
		>
			<Breadcrumbs items={breadcrubItems} />
			<PaymentListSection />
		</ContentLayout>
	);
}
