import {SalesBarChart} from './sales-bar-chart';
import {InventoryValuationCard} from './inventory-valuation-card';
import {TechnicianProductivityTable} from './technician-productivity-table';

export function ReportsSection() {
	return (
		<div className="flex max-w-none w-full flex-col gap-[18px]">
			<div>
				<div className="text-xl font-extrabold tracking-tight text-ink">
					Reports
				</div>
				<div className="mt-0.5 text-[13px] font-medium text-ink-faint">
					Sales trends, technician performance and inventory valuation
				</div>
			</div>
			<div className="grid items-start gap-[18px] grid-cols-1 lg:grid-cols-[2fr_1fr]">
				<SalesBarChart />
				<InventoryValuationCard />
			</div>
			<TechnicianProductivityTable />
		</div>
	);
}
