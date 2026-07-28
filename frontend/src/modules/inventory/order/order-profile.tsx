import {Button} from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import {Separator} from '@/components/ui/separator';
import {dateParser} from '@/lib/util/utils';
import {File} from 'lucide-react';
import {useNavigate} from 'react-router-dom';
import useOrderStore from '../_components/hooks/use-orders';
import {Badge} from '@/components/ui/badge';

const orderStatusStyles: Record<string, string> = {
	Draft: 'bg-sunk text-ink-soft border-transparent',
	Pending: 'bg-warning-soft text-warning border-transparent',
	Approved: 'bg-brand-accent-soft text-brand-accent border-transparent',
	'Partially Delivered': 'bg-warning-soft text-warning border-transparent',
	Delivered: 'bg-success-soft text-success border-transparent',
	Stocked: 'bg-success-soft text-success border-transparent',
	Cancelled: 'bg-danger-soft text-danger border-transparent',
};

export function OrderProfile() {
	const navigate = useNavigate();
	const {data} = useOrderStore();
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
						{`Order #${data.order_id}`}
					</CardTitle>
					{data && (
						<CardDescription className="text-ink-faint">
							Expected Arrival: {dateParser(data.expected_arrival ?? '')}
						</CardDescription>
					)}
				</div>
				<div className="ml-auto flex items-center gap-1">
					<Button
						size="sm"
						variant="outline"
						className="h-8 gap-1 border-line text-ink hover:bg-sunk"
						onClick={() => {
							navigate(`view/${data.order_id}`);
						}}
					>
						<File className="h-3.5 w-3.5" />
						<span className="lg:sr-only xl:not-sr-only xl:whitespace-nowrap">
							View More
						</span>
					</Button>
				</div>
			</CardHeader>
			<CardContent className="p-6 text-sm">
				<div className="grid gap-3">
					<div className="font-semibold text-ink">Information</div>
					<ul className="grid gap-3">
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Supplier</span>
							<span className="text-ink">{data.supplier?.name}</span>
						</li>{' '}
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Relationship</span>
							<span className="text-ink">{data.supplier?.relationship}</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Contact</span>
							<span className="text-ink">{data.supplier?.contact_number}</span>
						</li>
					</ul>
				</div>
				<Separator className="my-4 bg-line-soft" />
				<div>
					<ul className="grid gap-3">
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Order Status</span>
							<Badge
								className={
									orderStatusStyles[data.order_status ?? ''] ??
									'bg-sunk text-ink-soft border-transparent'
								}
							>
								{data.order_status}
							</Badge>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Payment Method</span>
							<span className="text-ink">{data.order_payment_method}</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Payment Status</span>
							<span className="text-ink">{data.order_payment_status}</span>
						</li>
					</ul>
				</div>
				<Separator className="my-4 bg-line-soft" />
				<div>
					<ul className="grid gap-3">
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Order qty</span>
							<span className="text-ink">
								{data.order_products?.length === 0
									? 'No item'
									: `${data.order_products?.reduce((sum, product) => sum + (product.total_quantity || 0), 0)} items`}
							</span>
						</li>
						<li className="flex items-start flex-col gap-1">
							<span className="text-ink-faint">Note</span>
							<span className="text-ink">{data.notes}</span>
						</li>
					</ul>
				</div>
			</CardContent>
		</Card>
	);
}
