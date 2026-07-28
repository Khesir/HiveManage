import {Button} from '@/components/ui/button';
import {List} from 'lucide-react';
import {useEffect, useState} from 'react';
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTrigger,
} from '@/components/ui/sheet';
import {Badge} from '@/components/ui/badge';
import {Card} from '@/components/ui/card';
import {OrderProduct} from '@/components/validation/order-product';
import {LogTable} from './log-table';
import {AddDeliveredProductDialogue} from './AddDelivery/add-delivered-product-dialogue';
import {AddResolveProductDialogue} from './AddResolve/add-resolve-product-dialogue';

interface Props {
	orderProduct: OrderProduct;
}
export function LogSheet({orderProduct}: Props) {
	const [sheet, setSheet] = useState<boolean>();
	useEffect(() => {
		setSheet(false);
	}, []);
	return (
		<Sheet open={sheet} onOpenChange={setSheet}>
			<SheetTrigger asChild>
				<Button className="bg-brand-accent text-paper hover:bg-brand-accent/90">
					<List className="w-4 h-4" />
				</Button>
			</SheetTrigger>
			<SheetContent className="max-w-none w-[900px] border-line bg-paper">
				<SheetHeader className="pb-5">
					<div className="flex gap-5">
						<div className="relative max-h-[300px] overflow-hidden border border-line rounded-md w-[300px] flex">
							<img
								src={
									typeof orderProduct?.product?.img_url === 'string'
										? orderProduct.product.img_url
										: `/img/placeholder.jpg`
								}
								alt="Selected profile"
								className="object-cover h-full max-h-[300px]"
							/>
						</div>
						<div className="grid grid-cols-2 gap-5 w-full">
							<div className="col-span-2 text-2xl flex-col text-ink">
								<div>{orderProduct?.product?.name ?? 'N/A'}</div>
								{orderProduct && (
									<Badge className="bg-sunk text-ink-soft border-transparent">
										{orderProduct.status}
									</Badge>
								)}
							</div>
							<Card className="flex flex-col justify-between p-2 border-line bg-sunk text-ink">
								<div>Total Quantity</div>
								<div className="pb-3">
									{orderProduct?.total_quantity ?? 'N/A'}
								</div>
							</Card>
							<Card className="flex flex-col p-2 border-line bg-sunk text-ink">
								<div>Ordered Quantity</div>
								<div className="pb-3">
									{orderProduct?.ordered_quantity ?? 'N/A'}
								</div>
							</Card>
							<Card className="flex flex-col justify-between p-2 border-line bg-sunk text-ink">
								<div>Delivered Quantity</div>
								<div className="pb-3">
									{orderProduct?.delivered_quantity ?? 'N/A'}
								</div>
							</Card>
							<Card className="flex flex-col justify-between p-2 border-line bg-sunk text-ink">
								<div>Resolved Quantity</div>
								<div className="pb-3">
									{orderProduct?.resolved_quantity ?? 'N/A'}
								</div>
							</Card>
						</div>
					</div>
				</SheetHeader>
				<div className="space-x-3 pb-5 flex">
					<AddDeliveredProductDialogue orderProduct={orderProduct} />
					<AddResolveProductDialogue orderProduct={orderProduct} />
				</div>
				<LogTable orderProduct={orderProduct} />
			</SheetContent>
		</Sheet>
	);
}
