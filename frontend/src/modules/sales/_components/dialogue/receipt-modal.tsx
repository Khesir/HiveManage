import {Printer} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogTitle,
} from '@/components/ui/dialog';

export type ReceiptItem = {
	name: string;
	quantity: number;
	unit_price: number;
	total_price: number;
};

export type ReceiptData = {
	title: string;
	reference: string;
	date: string;
	customer_name?: string;
	items: ReceiptItem[];
	subtotal: number;
	discount_amount: number;
	vat_amount: number;
	total: number;
	payment_method: string;
	paid_amount: number;
	change_amount: number;
	reference_number?: string;
};

type Props = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	receipt: ReceiptData | null;
};

const formatCurrency = (value: number) => `₱${value.toFixed(2)}`;

export function ReceiptModal({open, onOpenChange, receipt}: Props) {
	if (!receipt) return null;

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[420px] rounded-[18px] border-line bg-paper p-7">
				<DialogTitle className="sr-only">{receipt.title}</DialogTitle>
				<DialogDescription className="sr-only">
					Reference #{receipt.reference} · {receipt.date}
				</DialogDescription>
				<div id="receipt-print-area" className="text-ink">
					<div className="mb-5 text-center">
						<p className="text-base font-extrabold text-ink">HiveManage</p>
						<p className="mt-0.5 text-xs font-semibold text-ink-faint">
							{receipt.title} · #{receipt.reference}
						</p>
					</div>
					{receipt.customer_name && (
						<p className="mb-3 text-xs font-semibold text-ink-faint">
							Customer: {receipt.customer_name}
						</p>
					)}
					<div className="mb-3.5 flex justify-between pb-3.5 text-[12.5px] font-semibold text-ink-soft">
						<span>{receipt.date}</span>
						<span>{receipt.payment_method}</span>
					</div>
					<div className="mb-3.5 border-t border-dashed border-line" />
					<div className="mb-3.5 flex flex-col gap-2 pb-3.5">
						{receipt.items.map((item, index) => (
							<div
								key={index}
								className="flex items-center justify-between gap-2 text-[12.5px]"
							>
								<span className="font-semibold text-ink-soft">
									{item.quantity}× {item.name}
								</span>
								<span className="font-bold text-ink">
									{formatCurrency(item.total_price)}
								</span>
							</div>
						))}
					</div>
					<div className="mb-3.5 border-t border-dashed border-line" />
					<div className="flex flex-col gap-1.5">
						<div className="flex items-center justify-between text-[12.5px] font-semibold text-ink-soft">
							<span>Subtotal</span>
							<span>{formatCurrency(receipt.subtotal)}</span>
						</div>
						<div className="flex items-center justify-between text-[12.5px] font-semibold text-ink-soft">
							<span>Discount</span>
							<span>-{formatCurrency(receipt.discount_amount)}</span>
						</div>
						<div className="flex items-center justify-between text-[12.5px] font-semibold text-ink-soft">
							<span>VAT</span>
							<span>{formatCurrency(receipt.vat_amount)}</span>
						</div>
						<div className="flex items-center justify-between border-t border-line pt-2 text-base font-extrabold text-ink">
							<span>Total</span>
							<span>{formatCurrency(receipt.total)}</span>
						</div>
					</div>
					<div className="mt-3.5 flex flex-col gap-1.5 border-t border-dashed border-line pt-3.5">
						<div className="flex items-center justify-between text-[12.5px] font-semibold text-ink-soft">
							<span>Paid</span>
							<span>{formatCurrency(receipt.paid_amount)}</span>
						</div>
						<div className="flex items-center justify-between text-[12.5px] font-semibold text-ink-soft">
							<span>Change</span>
							<span>{formatCurrency(receipt.change_amount)}</span>
						</div>
						{receipt.reference_number && (
							<div className="flex items-center justify-between text-[12.5px] font-semibold text-ink-soft">
								<span>Reference No.</span>
								<span>{receipt.reference_number}</span>
							</div>
						)}
					</div>
				</div>
				<div className="mt-6 flex gap-2.5 print:hidden">
					<Button
						type="button"
						variant="outline"
						className="flex-1 rounded-[10px] border-line text-ink-soft hover:bg-sunk"
						onClick={() => onOpenChange(false)}
					>
						Close
					</Button>
					<Button
						type="button"
						className="flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-ink text-paper hover:bg-ink/90"
						onClick={() => window.print()}
					>
						<Printer className="h-3.5 w-3.5" />
						Print Receipt
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
