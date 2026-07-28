import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import {Badge} from '@/components/ui/badge';
import {Separator} from '@/components/ui/separator';
import {dateParser} from '@/lib/util/utils';
import usePaymentFormStore from '../_component/use-payments-hook';

export function PaymentProfile() {
	const {data} = usePaymentFormStore();
	if (!data) {
		return (
			<Card
				className="overflow-hidden border-line bg-paper"
				x-chunk="dashboard-05-chunk-4"
			>
				<CardHeader className="flex flex-row items-start bg-sunk text-ink-soft">
					Not Found
				</CardHeader>
			</Card>
		);
	}
	return (
		<Card
			className="overflow-hidden border-line bg-paper"
			x-chunk="dashboard-05-chunk-4"
		>
			<CardHeader className="flex flex-row items-start bg-sunk">
				<div className="grid gap-0.5">
					<CardTitle className="group flex items-center gap-2 text-lg text-ink">
						{`#${data.payment_id}`}
					</CardTitle>
					{data && (
						<CardDescription className="text-ink-faint">
							Created at: {dateParser(data.created_at ?? '', true)}
						</CardDescription>
					)}
				</div>
				<div className="ml-auto">
					{data.is_refund ? (
						<Badge className="bg-danger-soft text-danger border-transparent">
							Refund
						</Badge>
					) : (
						<Badge className="bg-success-soft text-success border-transparent">
							Payment
						</Badge>
					)}
				</div>
			</CardHeader>
			<CardContent className="p-6 text-sm">
				<div className="grid gap-3">
					<div className="font-semibold text-ink">Information</div>
					<ul className="grid gap-3">
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Payment Method</span>
							<span className="text-ink">{data.payment_method}</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Payment Type</span>
							<span className="text-ink">{data.payment_type}</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Ref #</span>
							<span className="text-ink">
								{data.reference_number
									? data.reference_number
									: 'No # provided'}
							</span>
						</li>
						{data.is_refund && data.related_payment_id && (
							<li className="flex items-center justify-between">
								<span className="text-ink-faint">Related Payment</span>
								<span className="text-ink">{`#${data.related_payment_id}`}</span>
							</li>
						)}
					</ul>
				</div>
				<Separator className="my-4 bg-line-soft" />
				<div className="grid gap-3">
					<div className="font-semibold text-ink">Amounts</div>
					<ul className="grid gap-3">
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Amount</span>
							<span className="text-ink">{data.amount}</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Paid Amount</span>
							<span className="text-ink">{data.paid_amount}</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Change Amount</span>
							<span className="text-ink">{data.change_amount ?? 0}</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Discount Amount</span>
							<span className="text-ink">{data.discount_amount ?? 0}</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">VAT</span>
							<span className="text-ink">{data.vat_amount ?? 0}</span>
						</li>
					</ul>
				</div>
			</CardContent>
		</Card>
	);
}
