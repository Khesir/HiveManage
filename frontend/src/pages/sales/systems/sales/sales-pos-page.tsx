import {ContentLayout} from '@/components/appLayout/content-layout';

import {Breadcrumbs} from '@/components/ui/breadcrumbs';
import SalesPosSection from '@/modules/sales/_sections/sales/sales-pos-section';

const breadcrubItems = [
	{title: 'Dashboard', link: '/sales/dashboard'},
	{title: 'POS', link: '/sales/pos'},
];

export default function SalesPosPage() {
	return (
		<ContentLayout title="HiveManage Management Systems" subtitle="Point of sale checkout">
			<Breadcrumbs items={breadcrubItems} />
			<SalesPosSection />
		</ContentLayout>
	);
}
