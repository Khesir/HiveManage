import SupplierList from '../../suppliers/supplier-list';
import {SupplierProfile} from '../../suppliers/supplier-profile';

export default function SupplierListView() {
	return (
		<div className="flex flex-col gap-[18px] px-4">
			<div className="flex items-center justify-between">
				<div>
					<div className="text-xl font-extrabold tracking-tight text-ink">
						Suppliers
					</div>
					<div className="mt-0.5 text-sm font-medium text-ink-faint">
						Vendor relationships and sourcing notes
					</div>
				</div>
			</div>
			<div className="grid items-start gap-4 lg:grid-cols-3">
				<div className="lg:col-span-2">
					<SupplierList />
				</div>
				<div className="flex flex-col gap-4">
					{/* Supplier Profile */}
					<SupplierProfile />
				</div>
			</div>
		</div>
	);
}
