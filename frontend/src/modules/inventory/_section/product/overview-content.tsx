import ProductWithDetailsList from '../../products/product-list';
import {useSearchParams} from 'react-router-dom';

import {ProductInformationPanel} from '../../products/product-information-panel';
import {LowStockBanner} from '../../products/low-stock-banner';

// Two-column layout per docs/design/HiveManage-Redesign.dc.html lines 507-552:
// table on the left, sticky "Information" panel for the selected/featured
// product on the right.
export default function InventorySection() {
	const [searchParams] = useSearchParams();

	return (
		<div className="grid items-start gap-[22px] p-4 sm:px-6 lg:grid-cols-[minmax(520px,1.7fr)_minmax(300px,1fr)]">
			<div className="flex flex-col gap-4">
				<LowStockBanner />
				<ProductWithDetailsList searchParams={searchParams} />
			</div>
			<div className="flex flex-col gap-4">
				<ProductInformationPanel />
			</div>
		</div>
	);
}
