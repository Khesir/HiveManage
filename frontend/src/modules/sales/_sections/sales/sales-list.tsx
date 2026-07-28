import {useNavigate, useSearchParams} from 'react-router-dom';
import {Plus} from 'lucide-react';
import SalesList from '../../sales/sales-list';
import {SalesReportDialog} from '../../_components/reports/sales-report-dialog';

export default function SalesListSection() {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();

	return (
		<div className="flex max-w-none w-full flex-col gap-[18px]">
			<div className="flex items-center justify-between">
				<div>
					<div className="text-[20px] font-extrabold tracking-tight text-ink">
						Sales
					</div>
					<div className="mt-0.5 text-[13px] font-medium text-ink-faint">
						Transaction history across all handlers
					</div>
				</div>
				<div className="flex items-center gap-2.5">
					<SalesReportDialog />
					<button
						onClick={() => navigate('../create')}
						className="flex items-center gap-1.5 rounded-[10px] bg-ink px-4 py-2 text-[13px] font-bold text-paper hover:opacity-90"
					>
						<Plus className="h-3.5 w-3.5" />
						New Sale
					</button>
				</div>
			</div>
			<SalesList searchParams={searchParams} />
		</div>
	);
}
