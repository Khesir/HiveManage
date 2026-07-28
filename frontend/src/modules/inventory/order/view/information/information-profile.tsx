import {Separator} from '@/components/ui/separator';

import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from '@/components/ui/card';
import {dateParser} from '@/lib/util/utils';
import {Badge} from '@/components/ui/badge';
import useOrderStore from '@/api/order-state';

const orderStatusStyles: Record<string, string> = {
	Draft: 'bg-sunk text-ink-soft border-transparent',
	Pending: 'bg-warning-soft text-warning border-transparent',
	Approved: 'bg-brand-accent-soft text-brand-accent border-transparent',
	'Partially Delivered': 'bg-warning-soft text-warning border-transparent',
	Delivered: 'bg-success-soft text-success border-transparent',
	Stocked: 'bg-success-soft text-success border-transparent',
	Cancelled: 'bg-danger-soft text-danger border-transparent',
};

export default function OrderInformationProfile() {
	const {selectedOrder, loading} = useOrderStore();

	if (loading) {
		return <div className="text-ink-faint">Skeleton loading</div>;
	}
	return (
		<div className="w-full flex-col sm:gap-4">
			<div>
				<Card
					className="overflow-hidden border-line bg-paper"
					x-chunk="dashboard-05-chunk-4"
				>
					<CardHeader className="flex flex-row items-start bg-sunk">
						<div className="grid gap-0.5">
							<CardTitle className="group flex items-center gap-2 text-lg text-ink">
								{`Order #${selectedOrder.order_id}`}
							</CardTitle>
							{selectedOrder && (
								<CardDescription className="text-ink-faint">
									Expected Arrival:{' '}
									{selectedOrder.expected_arrival
										? dateParser(selectedOrder.expected_arrival)
										: 'Invalid date'}
								</CardDescription>
							)}
						</div>
					</CardHeader>
					<CardContent className="p-6 text-sm">
						<div className="grid gap-3">
							<div className="font-semibold text-ink">Information</div>
							<ul className="grid gap-3">
								<li className="flex items-center justify-between">
									<span className="text-ink-faint">Supplier</span>
									<span className="text-ink">
										{selectedOrder.supplier?.name}
									</span>
								</li>{' '}
								<li className="flex items-center justify-between">
									<span className="text-ink-faint">Relationship</span>
									<span className="text-ink">
										{selectedOrder.supplier?.relationship}
									</span>
								</li>
								<li className="flex items-center justify-between">
									<span className="text-ink-faint">Contact</span>
									<span className="text-ink">
										{selectedOrder.supplier?.contact_number}
									</span>
								</li>
							</ul>
						</div>
						<Separator className="my-4 bg-line-soft" />
						<div>
							<ul className="grid gap-3">
								<li className="flex items-center justify-between">
									<span className="text-ink-faint">Order value</span>
									<span className="text-ink">
										{selectedOrder.order_products?.reduce(
											(sum, pOrder) =>
												sum +
												(pOrder.total_quantity || 0) *
													Number(pOrder.unit_price || 0),
											0,
										)}
									</span>
								</li>
								<li className="flex items-center justify-between">
									<span className="text-ink-faint">Order Status</span>
									<Badge
										className={
											orderStatusStyles[selectedOrder.order_status ?? ''] ??
											'bg-sunk text-ink-soft border-transparent'
										}
									>
										{selectedOrder.order_status}
									</Badge>
								</li>
								<li className="flex items-center justify-between">
									<span className="text-ink-faint">Payment Method</span>
									<span className="text-ink">
										{selectedOrder.order_payment_method}
									</span>
								</li>
								<li className="flex items-center justify-between">
									<span className="text-ink-faint">Payment Status</span>
									<span className="text-ink">
										{selectedOrder.order_payment_status}
									</span>
								</li>
							</ul>
						</div>
						<Separator className="my-4 bg-line-soft" />
						<div>
							<ul className="grid gap-3">
								<li className="flex items-center justify-between">
									<span className="text-ink-faint">Order qty</span>
									<span className="text-ink">
										{selectedOrder.order_products?.length === 0
											? 'No item'
											: `${selectedOrder.order_products?.reduce((sum, product) => sum + (product.total_quantity || 0), 0)} items`}
									</span>
								</li>
								<li className="flex items-start flex-col gap-1">
									<span className="text-ink-faint">Note</span>
									<span className="text-ink">{selectedOrder.notes}</span>
								</li>
							</ul>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
