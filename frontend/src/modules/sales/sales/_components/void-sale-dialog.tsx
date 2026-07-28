import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogTitle,
} from '@/components/ui/dialog';
import {VoidSales} from '@/api/sales-api';
import {Sales} from '@/components/validation/sales';

interface Props {
	sale: Sales | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onVoided: (salesId: number) => void;
}

export function VoidSaleDialog({sale, open, onOpenChange, onVoided}: Props) {
	const [isSubmitting, setIsSubmitting] = useState(false);

	const handleConfirm = async () => {
		if (!sale?.sales_id) return;
		setIsSubmitting(true);
		const success = await VoidSales(sale.sales_id);
		setIsSubmitting(false);
		if (success) {
			onVoided(sale.sales_id);
			onOpenChange(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="border-line bg-paper">
				<DialogTitle className="text-ink">Void sale</DialogTitle>
				<DialogDescription className="text-ink-faint">
					Are you sure you want to void sale #{sale?.sales_id}? This cannot be
					undone.
				</DialogDescription>
				<DialogFooter>
					<Button
						variant="outline"
						className="border-line text-ink hover:bg-sunk"
						onClick={() => onOpenChange(false)}
					>
						Cancel
					</Button>
					<Button
						variant={'destructive'}
						onClick={handleConfirm}
						disabled={isSubmitting}
					>
						Confirm
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
