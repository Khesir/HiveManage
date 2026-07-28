import {Sales} from '@/components/validation/sales';

interface Props {
	data: Sales;
}

const STATUS_STYLES: Record<string, string> = {
	Completed: 'bg-success-soft text-success',
	'Partially Completed': 'bg-warning-soft text-warning',
	Pending: 'bg-warning-soft text-warning',
	Cancelled: 'bg-danger-soft text-danger',
};

export function SalesInfoCard({data}: Props) {
	const status = (data.status as string) ?? 'Pending';
	const statusStyle = STATUS_STYLES[status] ?? 'bg-sunk text-ink-soft';

	return (
		<div className="overflow-hidden rounded-2xl border border-line bg-paper">
			<div className="flex items-start gap-2 border-b border-line bg-sunk px-5 py-4">
				<div className="grid gap-0.5">
					<div className="text-[14.5px] font-extrabold text-ink">
						{`#${data.sales_id} — ${data.customer?.firstname ?? ''} ${data.customer?.lastname ?? ''}`.trim()}
					</div>
					<div className="text-[12px] font-semibold text-ink-faint">
						{data.created_at
							? new Date(data.created_at).toLocaleString()
							: 'N/A'}
					</div>
				</div>
			</div>
			<div className="p-5 text-sm">
				<div className="grid gap-3">
					<div className="text-[13.5px] font-extrabold text-ink">
						Information
					</div>
					<ul className="grid gap-3">
						<li className="flex items-center justify-between">
							<span className="text-[12.5px] font-semibold text-ink-faint">
								Status
							</span>
							<span
								className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-bold ${statusStyle}`}
							>
								<span className="h-1.5 w-1.5 rounded-full bg-current" />
								{status}
							</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-[12.5px] font-semibold text-ink-faint">
								Quantity Sold
							</span>
							<span className="text-[13px] font-bold text-ink">
								{data.product_sold}
							</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-[12.5px] font-semibold text-ink-faint">
								Total Price
							</span>
							<span className="text-[13px] font-bold text-ink">
								₱{(data.total_price ?? 0).toLocaleString()}
							</span>
						</li>
					</ul>
				</div>
				<div className="my-4 h-px bg-line-soft" />
				<div>
					<ul className="grid gap-3">
						<li className="flex items-center justify-between">
							<span className="text-[12.5px] font-semibold text-ink-faint">
								Handled By
							</span>
							<span className="text-[13px] font-bold text-ink">
								{`${data.employee?.firstname ?? ''} ${data.employee?.lastname ?? ''}`.trim()}
							</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-[12.5px] font-semibold text-ink-faint">
								Payment Method
							</span>
							<span className="text-[13px] font-semibold text-ink-soft">
								{data.payment?.payment_method}
							</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-[12.5px] font-semibold text-ink-faint">
								Payment Type
							</span>
							<span className="text-[13px] font-semibold text-ink-soft">
								{data.payment?.payment_type}
							</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-[12.5px] font-semibold text-ink-faint">
								Discount Amount
							</span>
							<span className="text-[13px] font-semibold text-ink-soft">
								{data.payment?.discount_amount}
							</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-[12.5px] font-semibold text-ink-faint">
								Ref #
							</span>
							<span className="text-[13px] font-semibold text-ink-soft">
								{data.payment?.reference_number
									? data.payment?.reference_number
									: 'No # provided'}
							</span>
						</li>
					</ul>
				</div>
			</div>
		</div>
	);
}
